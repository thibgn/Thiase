import { useState } from "react";
import { Link, useForm } from "@inertiajs/react";
import { AuthLayout } from "@/components/layouts";
import {
  Button,
  InputField,
  SelectField,
  ChoiceRow,
  AutocompleteMultiSelect,
  SectionLabel,
  Divider,
} from "@/components/ui";
import {
  EXPERIENCE_LABELS,
  CITY_LABELS,
  LANGUAGE_LABELS,
  FOLLOWERS_RANGE_LABELS,
} from "@/lib/labels";

type ClaimProfile = {
  instagram_handle: string;
  full_name: string | null;
  rank_name: string | null;
};

type Props = {
  pending_handle?: string | null;
  partner_claim_handle?: string | null;
  claim_profile?: ClaimProfile | null;
  experience_options: string[];
  cities: string[];
  disabled_cities: string[];
  languages: string[];
  follower_ranges: string[];
};

function ClaimForm({
  profile,
  experienceOptions,
  cities,
  disabledCities,
  languages,
  followerRanges,
}: {
  profile: ClaimProfile;
  experienceOptions: string[];
  cities: string[];
  disabledCities: string[];
  languages: string[];
  followerRanges: string[];
}) {
  const form = useForm({
    instagram_handle: profile.instagram_handle,
    password: "",
    password_confirmation: "",
    full_name: profile.full_name ?? "",
    phone_number: "",
    email: "",
    ville_principale: "",
    ville_secondaire: "",
    followers_range: "",
    experience_preferences: [] as string[],
    languages: [] as string[],
  });

  function togglePreference(key: string) {
    const current = form.data.experience_preferences;
    form.setData(
      "experience_preferences",
      current.includes(key)
        ? current.filter((k) => k !== key)
        : [...current, key],
    );
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    form.post("/claim");
  }

  return (
    <form onSubmit={submit} className="space-y-10">
      <div className="rounded-lg bg-mist px-6 py-6 text-center">
        <SectionLabel>Invitation found</SectionLabel>
        <p className="mt-3 font-display text-h2 italic text-ink">
          @{profile.instagram_handle}
        </p>
        {profile.rank_name && (
          <p className="mt-1 text-body-sm text-gold">{profile.rank_name}</p>
        )}
      </div>

      <section className="space-y-6">
        <SectionLabel>Choose a password</SectionLabel>
        <InputField
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters."
          value={form.data.password}
          onChange={(e) => form.setData("password", e.target.value)}
          error={form.errors.password}
        />
        <InputField
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          value={form.data.password_confirmation}
          onChange={(e) =>
            form.setData("password_confirmation", e.target.value)
          }
          error={form.errors.password_confirmation}
        />
      </section>

      <Divider />

      <section className="space-y-6">
        <SectionLabel>About you</SectionLabel>
        <InputField
          label="Full name — optional"
          value={form.data.full_name}
          onChange={(e) => form.setData("full_name", e.target.value)}
          error={form.errors.full_name}
        />
        <SelectField
          label="Ville principale"
          required
          value={form.data.ville_principale}
          onChange={(e) => form.setData("ville_principale", e.target.value)}
          error={form.errors.ville_principale}
        >
          <option value="" disabled>
            —
          </option>
          {cities.map((key) => (
            <option
              key={key}
              value={key}
              disabled={disabledCities.includes(key)}
            >
              {CITY_LABELS[key] ?? key}
              {disabledCities.includes(key) ? " (coming soon)" : ""}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="Ville secondaire — optional"
          value={form.data.ville_secondaire}
          onChange={(e) => form.setData("ville_secondaire", e.target.value)}
          error={form.errors.ville_secondaire}
        >
          <option value="">—</option>
          {cities.map((key) => (
            <option
              key={key}
              value={key}
              disabled={disabledCities.includes(key)}
            >
              {CITY_LABELS[key] ?? key}
              {disabledCities.includes(key) ? " (coming soon)" : ""}
            </option>
          ))}
        </SelectField>
        <InputField
          label="Email"
          type="email"
          inputMode="email"
          value={form.data.email}
          onChange={(e) => form.setData("email", e.target.value)}
          error={form.errors.email}
        />
        <InputField
          label="Phone"
          type="tel"
          inputMode="tel"
          value={form.data.phone_number}
          onChange={(e) => form.setData("phone_number", e.target.value)}
          error={form.errors.phone_number}
        />
        <SelectField
          label="Instagram followers"
          value={form.data.followers_range}
          onChange={(e) => form.setData("followers_range", e.target.value)}
          error={form.errors.followers_range}
        >
          <option value="">—</option>
          {followerRanges.map((key) => (
            <option key={key} value={key}>
              {FOLLOWERS_RANGE_LABELS[key] ?? key}
            </option>
          ))}
        </SelectField>
      </section>

      <Divider />

      <section>
        <SectionLabel>Languages spoken</SectionLabel>
        <div className="mt-2">
          <AutocompleteMultiSelect
            label="Languages"
            options={languages}
            labels={LANGUAGE_LABELS}
            selected={form.data.languages}
            onChange={(next) => form.setData("languages", next)}
            error={form.errors.languages}
            placeholder="Search a language…"
          />
        </div>
      </section>

      <section>
        <SectionLabel>Experiences that interest you</SectionLabel>
        <div className="mt-2">
          {experienceOptions.map((key) => (
            <ChoiceRow
              key={key}
              label={EXPERIENCE_LABELS[key]?.label ?? key}
              hint={EXPERIENCE_LABELS[key]?.hint}
              selected={form.data.experience_preferences.includes(key)}
              onToggle={() => togglePreference(key)}
            />
          ))}
        </div>
      </section>

      <Button type="submit" full processing={form.processing}>
        Claim my profile
      </Button>
    </form>
  );
}

function PartnerClaimForm({ handle }: { handle: string }) {
  const form = useForm({
    instagram_handle: handle,
    password: "",
    password_confirmation: "",
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    form.post("/partner/claim");
  }

  return (
    <form onSubmit={submit} className="space-y-8">
      <div className="rounded-lg bg-mist px-6 py-6 text-center">
        <SectionLabel>Invitation found</SectionLabel>
        <p className="mt-3 font-display text-h2 italic text-ink">@{handle}</p>
        <Link
          href="/login?reset=1"
          className="mt-2 inline-block text-micro uppercase tracking-[0.1em] text-muted underline decoration-line-strong underline-offset-4 hover:text-ink"
        >
          Not you?
        </Link>
      </div>

      <div className="space-y-7">
        <SectionLabel>Choose a password</SectionLabel>
        <InputField
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters."
          value={form.data.password}
          onChange={(e) => form.setData("password", e.target.value)}
          error={form.errors.password}
          autoFocus
        />
        <InputField
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          value={form.data.password_confirmation}
          onChange={(e) => form.setData("password_confirmation", e.target.value)}
          error={form.errors.password_confirmation}
        />
      </div>

      <Button type="submit" full processing={form.processing}>
        Claim your access
      </Button>
    </form>
  );
}

export default function Login({
  pending_handle,
  partner_claim_handle,
  claim_profile,
  experience_options,
  cities,
  disabled_cities,
  languages,
  follower_ranges,
}: Props) {
  const [passwordStep, setPasswordStep] = useState(Boolean(pending_handle));
  const form = useForm({
    instagram_handle: pending_handle ?? "",
    password: "",
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    form.post("/login", {
      preserveScroll: true,
      onSuccess: () => {
        if (!passwordStep && form.data.instagram_handle.trim())
          setPasswordStep(true);
      },
    });
  }

  function changeHandle() {
    form.clearErrors();
    form.setData("password", "");
    setPasswordStep(false);
  }

  if (partner_claim_handle) {
    return (
      <AuthLayout title="Claim your access" contextLabel="Partner access">
        <PartnerClaimForm handle={partner_claim_handle} />
        <p className="mt-10 text-center text-body-sm italic text-muted">
          Access is extended by your Thiase concierge.
        </p>
      </AuthLayout>
    );
  }

  if (claim_profile) {
    return (
      <AuthLayout title="Claim your profile" contextLabel="Invitation found">
        <ClaimForm
          profile={claim_profile}
          experienceOptions={experience_options}
          cities={cities}
          disabledCities={disabled_cities}
          languages={languages}
          followerRanges={follower_ranges}
        />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Sign in" contextLabel="We find You">
      <form onSubmit={submit} className="space-y-7">
        {!passwordStep ? (
          <InputField
            label=""
            placeholder="@"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            value={form.data.instagram_handle}
            onChange={(e) => form.setData("instagram_handle", e.target.value)}
            error={form.errors.instagram_handle}
          />
        ) : (
          <div className="space-y-7">
            <div className="border-b border-line pb-4 text-center">
              <p className="text-label uppercase tracking-[0.18em] text-muted">
                Instagram
              </p>
              <p className="mt-2 font-display text-h2 italic text-ink">
                @{form.data.instagram_handle.replace(/^@/, "")}
              </p>
              <button
                type="button"
                onClick={changeHandle}
                className="mt-2 text-micro uppercase tracking-[0.1em] text-muted underline decoration-line-strong underline-offset-4 hover:text-ink"
              >
                Not you?
              </button>
            </div>
            <InputField
              label="Password"
              type="password"
              placeholder="Your password"
              autoComplete="current-password"
              value={form.data.password}
              onChange={(e) => form.setData("password", e.target.value)}
              error={form.errors.password}
              autoFocus
            />
          </div>
        )}
        <Button type="submit" full processing={form.processing}>
          Enter
        </Button>
      </form>
    </AuthLayout>
  );
}
