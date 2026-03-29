"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { createServiceRequest } from "@/lib/storage";
import { RequestUrgency } from "@/types";

type RequestFormProps = {
  serviceId: string;
  serviceTitle: string;
};

type RequestFormState = {
  name: string;
  email: string;
  phone: string;
  address: string;
  preferredDate: string;
  urgency: RequestUrgency;
  message: string;
};

const initialFormState: RequestFormState = {
  name: "",
  email: "",
  phone: "",
  address: "",
  preferredDate: "",
  urgency: "standard",
  message: "",
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const phonePattern = /^[+()\-\d\s]{8,20}$/;

const createDraftKey = (serviceId: string) =>
  `craftbridge-request-draft-${serviceId}`;

const getTodayDateValue = () => new Date().toISOString().split("T")[0];

export function RequestForm({ serviceId, serviceTitle }: RequestFormProps) {
  const [formState, setFormState] =
    useState<RequestFormState>(initialFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDraftReady, setIsDraftReady] = useState(false);

  const draftKey = useMemo(() => createDraftKey(serviceId), [serviceId]);

  const isNameValid = formState.name.trim().length >= 2;
  const isPhoneValid = phonePattern.test(formState.phone.trim());
  const isMessageValid = formState.message.trim().length >= 15;
  const canSubmit = isNameValid && isPhoneValid && isMessageValid;

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const rawDraft = window.localStorage.getItem(draftKey);
    if (!rawDraft) {
      setIsDraftReady(true);
      return;
    }

    try {
      const parsedDraft = JSON.parse(rawDraft) as Partial<RequestFormState>;

      setFormState((previous) => ({
        ...previous,
        name: typeof parsedDraft.name === "string" ? parsedDraft.name : "",
        email: typeof parsedDraft.email === "string" ? parsedDraft.email : "",
        phone: typeof parsedDraft.phone === "string" ? parsedDraft.phone : "",
        address:
          typeof parsedDraft.address === "string" ? parsedDraft.address : "",
        preferredDate:
          typeof parsedDraft.preferredDate === "string"
            ? parsedDraft.preferredDate
            : "",
        urgency:
          parsedDraft.urgency === "urgent" ||
          parsedDraft.urgency === "emergency"
            ? parsedDraft.urgency
            : "standard",
        message:
          typeof parsedDraft.message === "string" ? parsedDraft.message : "",
      }));
    } catch {
      window.localStorage.removeItem(draftKey);
    } finally {
      setIsDraftReady(true);
    }
  }, [draftKey]);

  useEffect(() => {
    if (!isDraftReady || typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(draftKey, JSON.stringify(formState));
  }, [draftKey, formState, isDraftReady]);

  const onChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = event.target;

    setFormState((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!canSubmit) {
      toast.error("Please complete all required fields correctly.");
      return;
    }

    setIsSubmitting(true);

    try {
      await wait(900);

      createServiceRequest({
        serviceId,
        serviceTitle,
        name: formState.name.trim(),
        email: formState.email.trim(),
        phone: formState.phone.trim(),
        address: formState.address.trim(),
        preferredDate: formState.preferredDate,
        urgency: formState.urgency,
        message: formState.message.trim(),
      });

      setFormState(initialFormState);
      if (typeof window !== "undefined") {
        window.localStorage.removeItem(draftKey);
      }
      toast.success("Request submitted successfully.");
    } catch {
      toast.error("Something went wrong while saving your request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const clearDraft = () => {
    setFormState(initialFormState);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(draftKey);
    }
    toast("Draft cleared.");
  };

  return (
    <form onSubmit={onSubmit} className="surface space-y-4 p-6 sm:p-7">
      <h2 className="text-xl font-semibold text-slate-900">
        Request This Service
      </h2>
      <p className="subtitle">
        Share your details for {serviceTitle}. Draft is automatically saved on
        this device.
      </p>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
        <span>
          Message should be at least 15 characters for better matching.
        </span>
        <button
          type="button"
          onClick={clearDraft}
          className="font-semibold text-slate-800 hover:text-slate-950"
        >
          Clear draft
        </button>
      </div>

      <div>
        <label htmlFor="name" className="field-label">
          Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          disabled={isSubmitting}
          value={formState.name}
          onChange={onChange}
          className="field-input"
          placeholder="Alex Johnson"
        />
        {!isNameValid && formState.name.length > 0 ? (
          <p className="mt-1 text-xs text-rose-600">
            Enter at least 2 characters.
          </p>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="email" className="field-label">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            disabled={isSubmitting}
            value={formState.email}
            onChange={onChange}
            className="field-input"
            placeholder="alex@email.com"
          />
        </div>

        <div>
          <label htmlFor="phone" className="field-label">
            Phone
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            required
            disabled={isSubmitting}
            value={formState.phone}
            onChange={onChange}
            className="field-input"
            placeholder="+1 555 102 4890"
          />
          {!isPhoneValid && formState.phone.length > 0 ? (
            <p className="mt-1 text-xs text-rose-600">
              Use a valid phone format.
            </p>
          ) : null}
        </div>
      </div>

      <div>
        <label htmlFor="address" className="field-label">
          Address (optional)
        </label>
        <input
          id="address"
          name="address"
          type="text"
          disabled={isSubmitting}
          value={formState.address}
          onChange={onChange}
          className="field-input"
          placeholder="Apartment, building, or area"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="preferredDate" className="field-label">
            Preferred Date (optional)
          </label>
          <input
            id="preferredDate"
            name="preferredDate"
            type="date"
            min={getTodayDateValue()}
            disabled={isSubmitting}
            value={formState.preferredDate}
            onChange={onChange}
            className="field-input"
          />
        </div>

        <div>
          <label htmlFor="urgency" className="field-label">
            Priority
          </label>
          <select
            id="urgency"
            name="urgency"
            disabled={isSubmitting}
            value={formState.urgency}
            onChange={onChange}
            className="field-input"
          >
            <option value="standard">standard</option>
            <option value="urgent">urgent</option>
            <option value="emergency">emergency</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="message" className="field-label">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          disabled={isSubmitting}
          value={formState.message}
          onChange={onChange}
          className="field-input"
          placeholder="Tell us the issue, preferred schedule, and any extra notes."
        />
        {!isMessageValid && formState.message.length > 0 ? (
          <p className="mt-1 text-xs text-rose-600">
            Please add at least 15 characters.
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={isSubmitting || !canSubmit}
        className="btn-primary w-full"
      >
        {isSubmitting ? "Submitting request..." : "Submit Request"}
      </button>
    </form>
  );
}
