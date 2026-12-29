"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import Header from "@/components/ui/header";
import Footer from "@/components/ui/footer";
import SnackBar, { showSnackbar } from "@/components/ui/snackbar";
import CreatorInput from "@/components/forms/creator-inputs";
import MainButton from "@/components/ui/buttons/main";
import { submitSuggestionRequest } from "@/client/support";

export default function SuggestionsPage() {
  const router = useRouter();
  const snackbar = useRef(null);
  const [isLoading, setIsLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [email, setEmail] = useState("");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsLoading(true);

    try {
      const response = await submitSuggestionRequest({
        title,
        description,
        email: email || "",
      });

      if (response.status !== 201) {
        showSnackbar(response.data?.message ?? "The suggestion could not be saved. Check the fields and try again.", response.status >= 500 ? "critic" : "warn", snackbar);
        return;
      }

      showSnackbar("Suggestion saved.", "valid", snackbar);
      window.setTimeout(() => router.push("/support/tickets"), 1200);
    } catch (error) {
      showSnackbar(error instanceof Error ? error.message : "The suggestion could not be saved. Try again.", "critic", snackbar);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr_auto] bg-background text-text">
      <Header />
      <SnackBar ref={snackbar} />
      <main id="content" className="mx-auto flex w-full max-w-xl flex-col px-4 py-12 md:px-8">
        <h1 className="text-4xl font-semibold tracking-tight">Make a suggestion</h1>
        <p className="mt-3 text-base leading-7 text-text-secondary">
          Describe a change that would make the workspace easier to use. The suggestion is saved with the workspace.
        </p>

        <form onSubmit={(event) => { void handleSubmit(event); }} className="mt-8 flex w-full flex-col rounded-xl border border-border bg-surface px-5 py-5">
          <CreatorInput
            label="Suggestion title"
            placeholder="Add a dark mode toggle"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required />
          <CreatorInput
            label="Suggestion details"
            placeholder="A theme switch in settings would make the workspace easier to read at night."
            type="textarea"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            required />
          <CreatorInput
            label="Contact email"
            placeholder="you@example.com"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required />

          <MainButton type="submit" size="w-full" isLoading={isLoading}>
            {isLoading ? "Saving…" : "Submit suggestion"}
          </MainButton>
        </form>
      </main>
      <Footer />
    </div>
  );
}
