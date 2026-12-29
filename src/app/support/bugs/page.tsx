"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import Header from "@/components/ui/header";
import Footer from "@/components/ui/footer";
import SnackBar, { showSnackbar } from "@/components/ui/snackbar";
import CreatorInput from "@/components/forms/creator-inputs";
import MainButton from "@/components/ui/buttons/main";
import { submitBugRequest } from "@/client/support";

export default function BugReportsPage() {
  const router = useRouter();
  const snackbar = useRef(null);
  const [isLoading, setIsLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [steps, setSteps] = useState("");
  const [version, setVersion] = useState("");
  const [email, setEmail] = useState("");
  const [screenUrl, setScreenUrl] = useState("");
  const [errorDate, setErrorDate] = useState("");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsLoading(true);

    try {
      const response = await submitBugRequest({
        title,
        description,
        steps,
        version,
        email: email || "",
        screenshot_url: screenUrl || "",
        error_date: errorDate,
      });

      if (response.status !== 201) {
        showSnackbar(response.data?.message ?? "The bug report could not be saved. Check the fields and try again.", response.status >= 500 ? "critic" : "warn", snackbar);
        return;
      }

      showSnackbar("Bug report saved.", "valid", snackbar);
      window.setTimeout(() => router.push("/support/tickets"), 1200);
    } catch (error) {
      showSnackbar(error instanceof Error ? error.message : "The bug report could not be saved. Try again.", "critic", snackbar);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr_auto] bg-background text-text">
      <Header />
      <SnackBar ref={snackbar} />
      <main id="content" className="mx-auto flex w-full max-w-xl flex-col px-4 py-12 md:px-8">
        <h1 className="text-4xl font-semibold tracking-tight">Report a bug</h1>
        <p className="mt-3 text-base leading-7 text-text-secondary">
          Describe what broke, how to reproduce it, and the version you used. The report is saved with the workspace.
        </p>

        <form onSubmit={(event) => { void handleSubmit(event); }} className="mt-8 flex w-full flex-col rounded-xl border border-border bg-surface px-5 py-5">
          <CreatorInput
            label="Short summary"
            placeholder="Sign-in stays on the login page"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required />
          <CreatorInput
            label="What happened"
            placeholder="After a successful sign-in, the dashboard did not open."
            type="textarea"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            required />
          <CreatorInput
            label="Steps to reproduce"
            placeholder="Open sign-in, enter the local account, and submit."
            type="textarea"
            value={steps}
            onChange={(event) => setSteps(event.target.value)}
            required />
          <CreatorInput
            label="NexZero version"
            placeholder="Local development"
            value={version}
            onChange={(event) => setVersion(event.target.value)}
            required />
          <CreatorInput
            label="Contact email"
            placeholder="you@example.com"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)} />
          <CreatorInput
            label="Screenshot link"
            placeholder="https://example.com/screenshot.png"
            type="textarea"
            value={screenUrl}
            onChange={(event) => setScreenUrl(event.target.value)} />

          <label className="mb-2 w-full text-sm text-text-secondary" htmlFor="bug-date">
            Date the bug happened <span className="text-danger">*</span>
          </label>
          <input
            id="bug-date"
            type="date"
            value={errorDate}
            onChange={(event) => setErrorDate(event.target.value)}
            className="mb-5 w-full rounded-md border border-border bg-surface-hover px-3 py-2 text-text"
            required />

          <MainButton type="submit" size="w-full" isLoading={isLoading}>
            {isLoading ? "Saving…" : "Submit bug report"}
          </MainButton>
        </form>
      </main>
      <Footer />
    </div>
  );
}
