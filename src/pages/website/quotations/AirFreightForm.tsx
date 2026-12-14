import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "../../../context/AuthContext";
import { createQuotationRequest } from "../../../services/quotationService";

const AIR_INCOTERMS = ["EXW", "FCA", "CPT", "CIP", "DAP", "DPU", "DDP"] as const;

const airSchema = z
  .object({
    first_name: z.string().trim().min(1, "First Name is required"),
    last_name: z.string().trim().min(1, "Last Name is required"),
    work_email: z.string().trim().min(1, "Work Email is required").email("Invalid email"),
    company_name: z.string().trim().min(1, "Company Name is required"),
    phone_number: z.string().trim().min(1, "Phone Number is required"),
    country: z.string().trim().min(1, "Country is required"),
    industry: z.string().trim().min(1, "Industry is required"),
    origin_airport: z.string().trim().min(1, "Origin Airport is required"),
    destination_airport: z.string().trim().min(1, "Destination Airport is required"),
    cargo_description: z.string().trim().min(1, "Cargo Description is required"),
    cargo_type: z.string().trim().min(1, "Cargo Type is required"),
    number_of_pieces: z
      .number({ message: "Number of Pieces is required" })
      .int("Must be a whole number")
      .positive("Must be greater than 0"),
    gross_weight: z
      .number({ message: "Gross Weight is required" })
      .positive("Must be greater than 0"),
    length: z
      .number({ message: "Length is required" })
      .positive("Must be greater than 0"),
    width: z
      .number({ message: "Width is required" })
      .positive("Must be greater than 0"),
    height: z
      .number({ message: "Height is required" })
      .positive("Must be greater than 0"),
    stackable: z.enum(["Yes", "No"]),
    temperature_controlled: z.enum(["Yes", "No"]),
    required_temperature: z.string().optional(),
    dangerous_goods: z.enum(["Yes", "No"]),
    dangerous_goods_details: z.string().optional(),
    preferred_incoterm: z.enum(AIR_INCOTERMS, {
      message: "Preferred Incoterm is required",
    }),
    cargo_ready_date: z.string().min(1, "Cargo Ready Date is required"),
    additional_notes: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.temperature_controlled === "Yes" &&
      (!data.required_temperature || data.required_temperature.trim() === "")
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Required Temperature is mandatory",
        path: ["required_temperature"],
      });
    }

    if (
      data.dangerous_goods === "Yes" &&
      (!data.dangerous_goods_details || data.dangerous_goods_details.trim() === "")
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Dangerous Goods Details are required",
        path: ["dangerous_goods_details"],
      });
    }
  });

type AirFormData = z.infer<typeof airSchema>;

export const AirFreightForm = () => {
  const { user } = useAuth();
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AirFormData>({
    resolver: zodResolver(airSchema),
    defaultValues: {
      stackable: "No",
      temperature_controlled: "No",
      dangerous_goods: "No",
    },
  });

  useEffect(() => {
    if (user) {
      reset((prev) => ({
        ...prev,
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        work_email: user.email || "",
      }));
    }
  }, [user, reset]);

  const tempControlled = watch("temperature_controlled");
  const dangerousGoods = watch("dangerous_goods");

  const onSubmit = async (values: AirFormData) => {
    try {
      setServerError(null);
      await createQuotationRequest({
        ...values,
        freight_mode: "air",
        stackable: values.stackable === "Yes",
        temperature_controlled: values.temperature_controlled === "Yes",
        required_temperature:
          values.temperature_controlled === "Yes" ? values.required_temperature : null,
        dangerous_goods: values.dangerous_goods === "Yes",
        dangerous_goods_details:
          values.dangerous_goods === "Yes" ? values.dangerous_goods_details : null,
      });
      setSubmitted(true);
    } catch {
      setServerError("Failed to submit request. Please check your connection or permissions.");
    }
  };

  if (submitted) {
    return (
      <div style={{ textAlign: "center", padding: "2rem 0" }}>
        <h3>Air Freight Quotation Request Sent</h3>
        <p style={{ color: "#64748b", margin: "0.5rem 0 1.5rem" }}>
          Saved to Directus successfully. A shipping expert will contact you shortly.
        </p>
        <button
          type="button"
          className="submit-quotation-btn"
          style={{ maxWidth: 220 }}
          onClick={() => {
            setSubmitted(false);
            reset({
              first_name: user?.first_name || "",
              last_name: user?.last_name || "",
              work_email: user?.email || "",
              stackable: "No",
              temperature_controlled: "No",
              dangerous_goods: "No",
            });
          }}
        >
          Send Another Request
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="section-label">Customer Information</div>
      <div className="form-grid-2">
        <div className="field-box">
          <label>First Name *</label>
          <input placeholder="Maya" {...register("first_name")} />
          {errors.first_name && <span className="error-msg">{errors.first_name.message}</span>}
        </div>
        <div className="field-box">
          <label>Last Name *</label>
          <input placeholder="Lindqvist" {...register("last_name")} />
          {errors.last_name && <span className="error-msg">{errors.last_name.message}</span>}
        </div>
      </div>

      <div className="form-grid-2">
        <div className="field-box">
          <label>Work Email *</label>
          <input type="email" placeholder="you@company.com" {...register("work_email")} />
          {errors.work_email && <span className="error-msg">{errors.work_email.message}</span>}
        </div>
        <div className="field-box">
          <label>Company Name *</label>
          <input placeholder="Company Name" {...register("company_name")} />
          {errors.company_name && <span className="error-msg">{errors.company_name.message}</span>}
        </div>
      </div>

      <div className="form-grid-3">
        <div className="field-box">
          <label>Phone Number *</label>
          <input type="tel" placeholder="010..." {...register("phone_number")} />
          {errors.phone_number && <span className="error-msg">{errors.phone_number.message}</span>}
        </div>
        <div className="field-box">
          <label>Country *</label>
          <input placeholder="Egypt" {...register("country")} />
          {errors.country && <span className="error-msg">{errors.country.message}</span>}
        </div>
        <div className="field-box">
          <label>Industry *</label>
          <input placeholder="Electronics" {...register("industry")} />
          {errors.industry && <span className="error-msg">{errors.industry.message}</span>}
        </div>
      </div>

      <div className="section-label">Air Shipment Details</div>
      <div className="form-grid-2">
        <div className="field-box">
          <label>Origin Airport *</label>
          <input placeholder="CAI - Cairo International" {...register("origin_airport")} />
          {errors.origin_airport && <span className="error-msg">{errors.origin_airport.message}</span>}
        </div>
        <div className="field-box">
          <label>Destination Airport *</label>
          <input placeholder="DXB - Dubai International" {...register("destination_airport")} />
          {errors.destination_airport && <span className="error-msg">{errors.destination_airport.message}</span>}
        </div>
      </div>

      <div className="form-grid-2">
        <div className="field-box">
          <label>Cargo Type *</label>
          <input placeholder="General Cargo" {...register("cargo_type")} />
          {errors.cargo_type && <span className="error-msg">{errors.cargo_type.message}</span>}
        </div>
        <div className="field-box">
          <label>Cargo Ready Date *</label>
          <input type="date" {...register("cargo_ready_date")} />
          {errors.cargo_ready_date && <span className="error-msg">{errors.cargo_ready_date.message}</span>}
        </div>
      </div>

      <div className="field-box">
        <label>Cargo Description *</label>
        <textarea rows={2} placeholder="Describe the items being shipped..." {...register("cargo_description")} />
        {errors.cargo_description && <span className="error-msg">{errors.cargo_description.message}</span>}
      </div>

      <div className="form-grid-2">
        <div className="field-box">
          <label>Number of Pieces *</label>
          <input
            type="number"
            min={1}
            step={1}
            placeholder="5"
            {...register("number_of_pieces", { valueAsNumber: true })}
          />
          {errors.number_of_pieces && <span className="error-msg">{errors.number_of_pieces.message}</span>}
        </div>
        <div className="field-box">
          <label>Gross Weight (kg) *</label>
          <input
            type="number"
            step="any"
            min={0.01}
            placeholder="120.5"
            {...register("gross_weight", { valueAsNumber: true })}
          />
          {errors.gross_weight && <span className="error-msg">{errors.gross_weight.message}</span>}
        </div>
      </div>

      <div className="form-grid-3">
        <div className="field-box">
          <label>Length (cm) *</label>
          <input
            type="number"
            step="any"
            min={0.01}
            placeholder="100"
            {...register("length", { valueAsNumber: true })}
          />
          {errors.length && <span className="error-msg">{errors.length.message}</span>}
        </div>
        <div className="field-box">
          <label>Width (cm) *</label>
          <input
            type="number"
            step="any"
            min={0.01}
            placeholder="80"
            {...register("width", { valueAsNumber: true })}
          />
          {errors.width && <span className="error-msg">{errors.width.message}</span>}
        </div>
        <div className="field-box">
          <label>Height (cm) *</label>
          <input
            type="number"
            step="any"
            min={0.01}
            placeholder="60"
            {...register("height", { valueAsNumber: true })}
          />
          {errors.height && <span className="error-msg">{errors.height.message}</span>}
        </div>
      </div>

      <div className="form-grid-2">
        <div className="field-box">
          <label>Preferred Incoterm *</label>
          <select {...register("preferred_incoterm")}>
            <option value="">Select Air Incoterm</option>
            {AIR_INCOTERMS.map((term) => (
              <option key={term} value={term}>
                {term}
              </option>
            ))}
          </select>
          {errors.preferred_incoterm && <span className="error-msg">{errors.preferred_incoterm.message}</span>}
        </div>
        <div className="field-box">
          <label>Stackable *</label>
          <select {...register("stackable")}>
            <option value="No">No</option>
            <option value="Yes">Yes</option>
          </select>
        </div>
      </div>

      <div className="form-grid-2">
        <div className="field-box">
          <label>Temperature Controlled *</label>
          <select {...register("temperature_controlled")}>
            <option value="No">No</option>
            <option value="Yes">Yes</option>
          </select>
        </div>
        <div className="field-box">
          <label>Dangerous Goods *</label>
          <select {...register("dangerous_goods")}>
            <option value="No">No</option>
            <option value="Yes">Yes</option>
          </select>
        </div>
      </div>

      {tempControlled === "Yes" && (
        <div className="field-box">
          <label>Required Temperature *</label>
          <input placeholder="e.g., 2°C to 8°C" {...register("required_temperature")} />
          {errors.required_temperature && <span className="error-msg">{errors.required_temperature.message}</span>}
        </div>
      )}

      {dangerousGoods === "Yes" && (
        <div className="field-box">
          <label>Dangerous Goods Details *</label>
          <textarea rows={2} placeholder="UN Number, Class, Packing Group..." {...register("dangerous_goods_details")} />
          {errors.dangerous_goods_details && <span className="error-msg">{errors.dangerous_goods_details.message}</span>}
        </div>
      )}

      <div className="field-box">
        <label>Additional Notes (Optional)</label>
        <textarea rows={2} placeholder="Any extra instructions..." {...register("additional_notes")} />
      </div>

      {serverError && <p className="error-msg">{serverError}</p>}

      <button type="submit" className="submit-quotation-btn" disabled={isSubmitting}>
        {isSubmitting ? "Submitting..." : "Submit"}
      </button>
    </form>
  );
};