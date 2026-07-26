"use client";

import { useState } from "react";
import { scoreGbp, type AuditResult, type GbpInput } from "@/lib/audit";

function Check({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

function Num({
  label,
  value,
  onChange,
  step = 1,
  min = 0,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  step?: number;
  min?: number;
}) {
  return (
    <label className="block text-sm">
      <span className="font-medium">{label}</span>
      <input
        type="number"
        value={value}
        min={min}
        step={step}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full mt-1 p-2 border rounded-lg"
      />
    </label>
  );
}

export default function AuditPage() {
  const [profileName, setProfileName] = useState("");
  const [category, setCategory] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [website, setWebsite] = useState(false);
  const [phone, setPhone] = useState(false);
  const [hours, setHours] = useState(false);
  const [logo, setLogo] = useState(false);
  const [cover, setCover] = useState(false);
  const [serviceArea, setServiceArea] = useState(false);
  const [responds, setResponds] = useState(false);
  const [attributes, setAttributes] = useState(0);
  const [photos, setPhotos] = useState(0);
  const [rating, setRating] = useState(0);
  const [reviews, setReviews] = useState(0);
  const [lastReviewDays, setLastReviewDays] = useState(0);
  const [posts90, setPosts90] = useState(0);
  const [qaAnswered, setQaAnswered] = useState(0);
  const [res, setRes] = useState<AuditResult | null>(null);

  function runAudit() {
    const input: GbpInput = {
      profileName,
      category,
      address,
      descriptionLen: description.length,
      website,
      phone,
      hours,
      logo,
      cover,
      serviceArea,
      responds,
      attributes,
      photos,
      rating,
      reviews,
      lastReviewDays,
      posts90,
      qaAnswered,
    };
    const result = scoreGbp(input);
    setRes(result);
    fetch("/api/audit-log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ score: result.total, grade: result.grade }),
    }).catch(() => {});
  }

  return (
    <main className="max-w-2xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-bold">Free Google Business Profile Health Audit</h1>
      <p className="text-gray-600 mt-2">Fill what you can — get a 0–100 score with fix tips.</p>

      <div className="mt-6 space-y-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block text-sm">
            <span className="font-medium">Business name</span>
            <input value={profileName} onChange={(e) => setProfileName(e.target.value)} className="w-full mt-1 p-2 border rounded-lg" />
          </label>
          <label className="block text-sm">
            <span className="font-medium">Primary category</span>
            <input value={category} onChange={(e) => setCategory(e.target.value)} className="w-full mt-1 p-2 border rounded-lg" />
          </label>
        </div>

        <label className="block text-sm">
          <span className="font-medium">Address / service area text</span>
          <input value={address} onChange={(e) => setAddress(e.target.value)} className="w-full mt-1 p-2 border rounded-lg" />
        </label>

        <label className="block text-sm">
          <span className="font-medium">Description</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full mt-1 p-2 border rounded-lg"
            placeholder="Services offered, service area, what makes you different…"
          />
        </label>

        <div className="grid sm:grid-cols-3 gap-3">
          <Check label="Has website" value={website} onChange={setWebsite} />
          <Check label="Has phone" value={phone} onChange={setPhone} />
          <Check label="Has hours" value={hours} onChange={setHours} />
          <Check label="Has logo" value={logo} onChange={setLogo} />
          <Check label="Has cover photo" value={cover} onChange={setCover} />
          <Check label="Service area set" value={serviceArea} onChange={setServiceArea} />
          <Check label="Replies to reviews" value={responds} onChange={setResponds} />
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <Num label="Attributes set (0-30)" value={attributes} onChange={setAttributes} />
          <Num label="Photos count" value={photos} onChange={setPhotos} />
          <Num label="Rating (0-5)" value={rating} onChange={setRating} step={0.1} />
          <Num label="Review count" value={reviews} onChange={setReviews} />
          <Num label="Days since last review" value={lastReviewDays} onChange={setLastReviewDays} />
          <Num label="Google Posts (90d)" value={posts90} onChange={setPosts90} />
          <Num label="Q&A answered" value={qaAnswered} onChange={setQaAnswered} />
        </div>

        <button
          onClick={runAudit}
          className="bg-brand text-white px-5 py-3 rounded-lg font-semibold hover:bg-brand-dark"
        >
          Run Audit
        </button>
      </div>

      {res && (
        <div className="mt-10 bg-white p-6 rounded-xl border shadow-sm">
          <div className="flex items-center gap-4">
            <div className="text-4xl font-bold text-brand">{res.total}</div>
            <div>
              <span className="inline-block bg-brand text-white px-2 py-1 rounded text-sm">Grade {res.grade}</span>
              <p className="text-sm text-gray-600 mt-1">
                {res.total >= 85
                  ? "Strong profile — minor tweaks only."
                  : res.total >= 70
                  ? "Good foundation, a few quick wins left."
                  : res.total >= 55
                  ? "Workable, but leaving local visibility on the table."
                  : "Needs real work before it can compete locally."}
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            {Object.entries(res.dims).map(([k, d]) => (
              <div key={k} className="flex items-center gap-3 text-sm">
                <span className="w-36">{k}</span>
                <div className="flex-1 h-2 bg-gray-100 rounded">
                  <div className="h-2 bg-brand rounded" style={{ width: `${(d.score / d.max) * 100}%` }} />
                </div>
                <span className="w-12 text-right text-gray-500">
                  {d.score}/{d.max}
                </span>
              </div>
            ))}
          </div>

          <ul className="mt-4 list-disc pl-5 space-y-1 text-sm text-gray-700">
            {res.tips.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </div>
      )}
    </main>
  );
}
