"use client";

import { ChangeEvent, FormEvent, useState } from "react";
import toast from "react-hot-toast";
import { createServiceRequest } from "@/lib/storage";

type RequestFormProps = {
  serviceId: string;
  serviceTitle: string;
};

type RequestFormState = {
  name: string;
  email: string;
  phone: string;
  message: string;
};

const initialFormState: RequestFormState = {
  name: "",
  email: "",
  phone: "",
  message: "",
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function RequestForm({ serviceId, serviceTitle }: RequestFormProps) {
  const [formState, setFormState] =
    useState<RequestFormState>(initialFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;

    setFormState((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      await wait(900);

      createServiceRequest({
        serviceId,
        serviceTitle,
        name: formState.name.trim(),
        email: formState.email.trim(),
        phone: formState.phone.trim(),
        message: formState.message.trim(),
      });

      setFormState(initialFormState);
      toast.success("Request submitted successfully.");
    } catch {
      toast.error("Something went wrong while saving your request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="surface space-y-4 p-6 sm:p-7">
      <h2 className="text-xl font-semibold text-slate-900">
        Request This Service
      </h2>
      <p className="subtitle">
        Share your details and we will connect you with the right provider.
      </p>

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
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn-primary w-full"
      >
        {isSubmitting ? "Submitting request..." : "Submit Request"}
      </button>
    </form>
  );
}
