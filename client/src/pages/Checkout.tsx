import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link, useSearch } from "wouter";
import { useI18n } from "@/lib/i18n";
import { usePageTitle } from "@/lib/usePageTitle";
import { pendingCheckout, useBag } from "@/lib/bag";
import { trpc } from "@/trpc";
import { PaymentMarks } from "@/components/PaymentMarks";
import { US_STATES, ZIP_PATTERN } from "@shared/states";

const EMPTY = { email: "", phone: "", name: "", line1: "", line2: "", city: "", state: "", postalCode: "" };
type Details = typeof EMPTY;
type Field = keyof Details;

// Kept for the visit so coming back from the payment page does not mean typing it all again.
const DETAILS_KEY = "md_checkout_details";
function loadDetails(): Details {
  try {
    const saved = JSON.parse(sessionStorage.getItem(DETAILS_KEY) ?? "{}");
    const out = { ...EMPTY };
    for (const key of Object.keys(EMPTY) as Field[]) if (typeof saved?.[key] === "string") out[key] = saved[key].slice(0, 255);
    return out;
  } catch {
    return { ...EMPTY };
  }
}

export function Checkout() {
  const { t, pick, money, locale } = useI18n();
  const c = t.checkout;
  usePageTitle(c.title);
  const bag = useBag();
  const cancelled = new URLSearchParams(useSearch()).get("cancelled") === "1";
  const utils = trpc.useUtils();
  const site = trpc.shop.site.useQuery();
  const settings = site.data?.settings ?? {};

  const ids = useMemo(() => bag.lines.map((l) => l.productId).sort((a, b) => a - b), [bag.lines]);
  const products = trpc.shop.byIds.useQuery({ ids }, { enabled: ids.length > 0, staleTime: 0, placeholderData: (prev) => prev });
  const checkout = trpc.shop.checkout.useMutation();
  const cancel = trpc.shop.cancelCheckout.useMutation({ onSettled: () => utils.shop.byIds.invalidate() });

  const [form, setForm] = useState<Details>(loadDetails);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [failure, setFailure] = useState<"not_configured" | "error" | null>(null);
  const set = (key: Field) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }));

  useEffect(() => {
    try {
      sessionStorage.setItem(DETAILS_KEY, JSON.stringify(form));
    } catch {
      /* the details just won't survive a reload */
    }
  }, [form]);

  // Coming back from the payment page without paying: release the pieces that were being held.
  const released = useRef(false);
  useEffect(() => {
    if (!cancelled || released.current) return;
    released.current = true;
    const token = pendingCheckout.get();
    if (token) {
      pendingCheckout.clear();
      cancel.mutate({ token });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cancelled]);

  if (bag.lines.length === 0) {
    return (
      <div className="page confirm">
        <h1>{t.bag.emptyTitle}</h1>
        <p>{t.bag.emptyBody}</p>
        <p><Link href="/shop" className="btn">{t.bag.browse}</Link></p>
      </div>
    );
  }

  const byId = new Map((products.data ?? []).map((p) => [p.id, p]));
  const loaded = Boolean(products.data) && !cancel.isPending;
  const rows = bag.lines.map((line) => {
    const product = byId.get(line.productId);
    const available = Boolean(product && product.priceCents != null && product.stock >= line.quantity);
    return { line, product, available };
  });
  const blocked = loaded && rows.some((r) => !r.available);
  const subtotal = rows.reduce((sum, r) => sum + (r.available ? r.product!.priceCents! * r.line.quantity : 0), 0);

  function validate() {
    const next: Partial<Record<Field, string>> = {};
    const v = (key: Field) => form[key].trim();
    if (!v("email")) next.email = c.required;
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email"))) next.email = c.invalidEmail;
    if (!v("phone")) next.phone = c.required;
    else if (v("phone").replace(/\D/g, "").length < 10) next.phone = c.invalidPhone;
    if (v("name").length < 2) next.name = c.required;
    if (v("line1").length < 3) next.line1 = c.required;
    if (v("city").length < 2) next.city = c.required;
    if (!form.state) next.state = c.required;
    if (!v("postalCode")) next.postalCode = c.required;
    else if (!ZIP_PATTERN.test(v("postalCode"))) next.postalCode = c.invalidZip;
    return next;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFailure(null);
    const next = validate();
    setErrors(next);
    const first = (Object.keys(EMPTY) as Field[]).find((key) => next[key]);
    if (first) {
      document.getElementById(`checkout-${first}`)?.focus();
      return;
    }
    try {
      const result = await checkout.mutateAsync({
        items: bag.lines,
        locale,
        previousToken: pendingCheckout.get(),
        customer: {
          email: form.email.trim(),
          phone: form.phone.trim(),
          name: form.name.trim(),
          line1: form.line1.trim(),
          line2: form.line2.trim() || undefined,
          city: form.city.trim(),
          state: form.state,
          postalCode: form.postalCode.trim(),
        },
      });
      if (result.ok) {
        pendingCheckout.set(result.token);
        window.location.assign(result.url);
        return;
      }
      if (result.reason === "not_configured") setFailure("not_configured");
      else await utils.shop.byIds.invalidate(); // stock changed under us: the notice below explains
    } catch {
      setFailure("error");
    }
  }

  const field = (key: Field, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, hint?: string) => (
    <div className="field">
      <label htmlFor={`checkout-${key}`}>{label}</label>
      <input
        id={`checkout-${key}`}
        className="input"
        value={form[key]}
        onChange={set(key)}
        aria-invalid={Boolean(errors[key])}
        aria-describedby={errors[key] ? `checkout-${key}-error` : hint ? `checkout-${key}-hint` : undefined}
        {...props}
      />
      {errors[key] ? <p className="field__error" id={`checkout-${key}-error`}>{errors[key]}</p> : null}
      {hint && !errors[key] ? <p className="field__hint" id={`checkout-${key}-hint`}>{hint}</p> : null}
    </div>
  );

  return (
    <div className="page">
      <header className="page-head">
        <h1>{c.title}</h1>
        <p><Link href="/bag" className="link">{c.back}</Link></p>
      </header>

      {cancelled ? <p className="notice">{t.bag.cancelled}</p> : null}
      {blocked ? (
        <p className="notice notice--error" role="alert">
          {c.fixCart} <Link href="/bag" className="link">{c.reviewCart}</Link>
        </p>
      ) : null}

      <form className="bag checkout" onSubmit={onSubmit} noValidate>
        <div className="checkout__steps">
          <fieldset className="checkout__step">
            <legend>{c.contact}</legend>
            <div className="form">
              <div className="form__row">
                {field("email", c.email, { type: "email", autoComplete: "email", inputMode: "email" }, c.emailHint)}
                {field("phone", c.phone, { type: "tel", autoComplete: "tel", inputMode: "tel" })}
              </div>
            </div>
          </fieldset>

          <fieldset className="checkout__step">
            <legend>{c.shipping}</legend>
            <div className="form">
              {field("name", c.name, { autoComplete: "shipping name" })}
              {field("line1", c.line1, { autoComplete: "shipping address-line1" })}
              {field("line2", c.line2, { autoComplete: "shipping address-line2" })}
              <div className="form__row form__row--3">
                {field("city", c.city, { autoComplete: "shipping address-level2" })}
                <div className="field">
                  <label htmlFor="checkout-state">{c.state}</label>
                  <select
                    id="checkout-state"
                    className="select"
                    autoComplete="shipping address-level1"
                    value={form.state}
                    onChange={set("state")}
                    aria-invalid={Boolean(errors.state)}
                    aria-describedby={errors.state ? "checkout-state-error" : undefined}
                  >
                    <option value="">{c.selectState}</option>
                    {US_STATES.map(([code, name]) => (
                      <option key={code} value={code}>{name}</option>
                    ))}
                  </select>
                  {errors.state ? <p className="field__error" id="checkout-state-error">{errors.state}</p> : null}
                </div>
                {field("postalCode", c.zip, { autoComplete: "shipping postal-code", inputMode: "numeric", maxLength: 10 })}
              </div>
              <div className="field">
                <label htmlFor="checkout-country">{c.country}</label>
                <input id="checkout-country" className="input" value={c.us} readOnly autoComplete="off" />
              </div>
            </div>
          </fieldset>

          <section className="checkout__step" aria-labelledby="checkout-delivery">
            <h2 id="checkout-delivery">{c.delivery}</h2>
            <p className="checkout__option">
              <span>{c.deliveryBody}</span>
              <strong>{t.bag.free}</strong>
            </p>
          </section>

          <section className="checkout__step" aria-labelledby="checkout-payment">
            <h2 id="checkout-payment">{c.payment}</h2>
            <p>{c.paymentBody}</p>
            <PaymentMarks label={c.accepted} />
          </section>
        </div>

        <aside className="summary" aria-label={t.order.summary}>
          <h2>{t.order.summary}</h2>
          <ul className="summary__items">
            {rows.map(({ line, product, available }) => (
              <li key={line.productId}>
                <div className="summary__img">{product?.images[0] ? <img src={product.images[0]} alt="" /> : null}</div>
                <div>
                  <span>{product ? pick(product, "name") : loaded ? t.bag.unavailable : t.common.loading}</span>
                  {loaded && !available ? <small className="line__warn">{t.bag.unavailable}</small> : <small>{c.qty(line.quantity)}</small>}
                </div>
                <span>{available ? money(product!.priceCents! * line.quantity) : null}</span>
              </li>
            ))}
          </ul>
          <dl>
            <dt>{t.bag.subtotal}</dt>
            <dd>{loaded ? money(subtotal) : "…"}</dd>
            <dt>{t.bag.shipping}</dt>
            <dd>{t.bag.free}</dd>
            <dt className="summary__total">{t.order.total}</dt>
            <dd>{loaded ? money(subtotal) : "…"}</dd>
          </dl>
          {failure === "error" ? <p className="notice notice--error" role="alert">{t.bag.error}</p> : null}
          {failure === "not_configured" ? (
            <p className="notice" role="alert">
              {t.bag.notConfigured} <Link href="/contact" className="link">{t.nav.contact}</Link>
            </p>
          ) : null}
          <button type="submit" className="btn btn--block" disabled={!loaded || blocked || checkout.isPending || subtotal === 0}>
            {checkout.isPending ? t.bag.redirecting : c.pay}
          </button>
          <small>{t.bag.taxNote}</small>
          <small>
            {c.agree} <Link href="/policies/returns" className="link">{c.returnsPolicy}</Link> {c.and}{" "}
            <Link href="/policies/terms" className="link">{c.termsPolicy}</Link>.
          </small>
          {settings.contactPhone || settings.contactEmail ? (
            <small>
              {c.help}{" "}
              {settings.contactPhone ? (
                <a className="link" href={`tel:${settings.contactPhone.replace(/[^+\d]/g, "")}`}>{settings.contactPhone}</a>
              ) : (
                <a className="link" href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>
              )}
            </small>
          ) : null}
        </aside>
      </form>
    </div>
  );
}
