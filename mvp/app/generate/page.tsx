"use client";

import { useState } from "react";
import type { GeneratedGbp } from "@/lib/llm";

export default function GeneratePage() {
  const [businessName, setBusinessName] = useState("");
  const [category, setCategory] = useState("");
  const [city, setCity] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GeneratedGbp | null>(null);
  const [error, setError] = useState("");

  async function generate() {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessName, category, city, notes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setResult(data as GeneratedGbp);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Generation failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-2xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-bold">AI GBP Content Generator</h1>
      <p className="text-gray-600 mt-2">
        Describe your business — get Google Posts, Q&A, a description, and a review reply.
      </p>

      <div className="mt-6 space-y-4">
        <label className="block text-sm">
          <span className="font-medium">Business name</span>
          <input
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            className="w-full mt-1 p-3 border rounded-lg"
            placeholder="Bright Smile Dental"
          />
        </label>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block text-sm">
            <span className="font-medium">Category</span>
            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full mt-1 p-3 border rounded-lg"
              placeholder="Dentist"
            />
          </label>
          <label className="block text-sm">
            <span className="font-medium">City / service area</span>
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full mt-1 p-3 border rounded-lg"
              placeholder="Austin, TX"
            />
          </label>
        </div>
        <label className="block text-sm">
          <span className="font-medium">Extra notes</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="w-full mt-1 p-3 border rounded-lg"
            placeholder="Family dentistry, weekend hours, new-patient specials"
          />
        </label>
        <button
          onClick={generate}
          disabled={loading || !businessName}
          className="bg-brand text-white px-5 py-3 rounded-lg font-semibold hover:bg-brand-dark disabled:opacity-50"
        >
          {loading ? "Generating…" : "Generate Content"}
        </button>
      </div>

      {error && <p className="mt-4 text-red-600 text-sm">{error}</p>}

      {result && (
        <div className="mt-8 bg-white p-6 rounded-xl border shadow-sm space-y-5">
          <div>
            <h3 className="font-semibold text-sm text-gray-500">GOOGLE POSTS</h3>
            <ul className="mt-1 list-disc pl-5 space-y-1 text-sm">
              {result.posts.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-sm text-gray-500">Q&A</h3>
            <div className="mt-1 space-y-2 text-sm">
              {result.qa.map((q, i) => (
                <div key={i}>
                  <p className="font-medium">Q: {q.question}</p>
                  <p className="text-gray-600">A: {q.answer}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-sm text-gray-500">DESCRIPTION</h3>
            <p className="mt-1 whitespace-pre-wrap text-sm">{result.description}</p>
          </div>
          <div>
            <h3 className="font-semibold text-sm text-gray-500">SUGGESTED ATTRIBUTES</h3>
            <div className="mt-1 flex flex-wrap gap-2">
              {result.attributes.map((a, i) => (
                <span key={i} className="bg-brand-light text-brand-dark px-2 py-1 rounded text-xs">
                  {a}
                </span>
              ))}
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-sm text-gray-500">REVIEW REPLY TEMPLATE</h3>
            <p className="mt-1 whitespace-pre-wrap text-sm">{result.reviewReply}</p>
          </div>
        </div>
      )}
    </main>
  );
}
