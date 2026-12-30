//Client side
"use client";

//Prebuilt ui imports
import SnackBar from "@/components/ui/snackbar";

//React imports
import { useState, KeyboardEvent, useRef, useEffect } from "react";

//Services imports
import { getSessionStr } from "@/services/session.service";

//Modules import
import { getUser } from "@/modules/user.module";
import { createProject } from "@/modules/project/main.module";

//Utils imports
import { getCached } from "@/utils/cache";
import { needsOnboarding, markOnboardingDone } from "@/utils/onboarding";

//Types imports
import type { UserData } from "@/types/user.types";
import type { Status } from "@/types/team.types";

//Next import
import { useRouter } from "next/navigation";

export default function GetStarted() {
  //Router statement
  const router = useRouter();

  //State handlers
  const [screenSelected, setScreenSelected] = useState<number>(1);
  const [newProjectName, setNewProjectName] = useState<string>("");
  const [newProjectDescription, setNewProjectDescription] = useState<string>("");
  
  //Tags & Status state
  const [tagInput, setTagInput] = useState<string>("");
  const [tags, setTags] = useState<string[]>([]);
  const [status, setStatus] = useState<Status>("Planning");

  //Signed in user, loaded on mount
  const [user, setUser] = useState<UserData | null>(null);

  //Form state
  const [ disabled, setDisabled ] = useState<boolean>(false);
  
  //Snackbar container
  const snackbar = useRef(null);

  //Constants
  const screens = 5;

  useEffect(() => {
    async function validator(){
      const token = getSessionStr();

      if(!token) return window.location.href = "/auth/signin";

      const got = await getUser(router);

      //getUser already logs out on 401 and reports other load errors
      if(!got) return;

      //Users with projects, or who finished/skipped onboarding, go to the dashboard
      if(!needsOnboarding(got)) return router.replace("/dashboard");

      setUser(got);
    }

    validator();
  }, [router]);

  //Handlers for arrays
  const addTag = () => {
    const tag = tagInput.trim().replace(/,+$/, "").trim();

    if (tag.length > 0 && !tags.includes(tag)) {
      setTags([...tags, tag]);
    }

    setTagInput("");
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const statusOptions: { value: Status; label: string; color: string }[] = [
    { value: "Backlog", label: "Backlog", color: "bg-text-tertiary" },
    { value: "Planning", label: "Planning", color: "bg-sky-400" },
    { value: "In progress", label: "In progress", color: "bg-amber-400" },
    { value: "On Hold", label: "On Hold", color: "bg-red-400" },
    { value: "Done", label: "Done", color: "bg-main text-on-main" },
  ];

  // Estado para controlar si el dropdown está abierto
  const [isStatusOpen, setIsStatusOpen] = useState(false);

  //The API rejects empty names; the description is optional
  const nameValid = newProjectName.trim().length > 0;

  //Function when users press "skip for now"
  const handleSkip = () => {
    if(user) markOnboardingDone(user);
    router.replace("/dashboard");
  }

  //Function when users press "launch"
  const handleCreateProject = async() => {
    if(!user || !nameValid) return;

    //Disable button during process
    setDisabled(true);

    //Create the project using module
    const result = await createProject({
      router,
      snackbar,
      user,
      project: {
        name: newProjectName.trim(),
        description: newProjectDescription.trim(),
        user,
        tags,
        status,
      }
    });

    if(!result) {
      setDisabled(false);
      return;
    }

    markOnboardingDone(user);

    //Adds the new project to the cached user, if the cache is still valid
    const cached = getCached();
    if(cached) {
      window.localStorage.setItem("user", JSON.stringify({
        ...cached,
        teams: [...(cached.teams ?? []), result],
      }));
    }

    router.replace("/dashboard");
  }

  return (
    <div className="relative min-h-screen w-screen overflow-hidden bg-background text-text">
    <SnackBar ref={snackbar} />
      
      {/* Linear-style Subtle Background Glow */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden flex justify-center">
        {/* Top subtle border glow */}
        <div className="absolute top-0 w-200 h-px bg-linear-to-r from-transparent via-white/20 to-transparent" />
        
        {/* Moving radial glow */}
        <div
          className={
            "absolute transition-[background-color,border-color,color,opacity,transform,box-shadow] duration-1000 ease-out rounded-full bg-white/[0.02] blur-3xl aspect-square blockd " +
            (screenSelected === 1 ? "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-200" :
             screenSelected === 2 ? "top-1/2 left-1/2 -translate-x-1/2 w-300" :
             screenSelected === 3 ? "-top-1/2 left-1/2 -translate-x-1/2 w-250" :
             screenSelected === 4 ? "top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 w-200" :
             "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-200")
          }
        />
      </div>

      {/* Screen 1: Start */}
      <section className={"flex-col justify-center items-center w-full min-h-screen text-center animate-fade-in-up px-6 py-2 relative z-10 " + (screenSelected === 1 ? "flex" : "hidden")}>
        <h1 className="text-4xl xl:text-6xl font-semibold tracking-tight text-text mb-6">
          Welcome to this new experience
        </h1>
        <p className="text-base xl:text-lg text-text-secondary font-light max-w-lg mb-10">
          Ravexzero keeps your projects, tasks, and team in one workspace.
        </p>

        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            className="min-h-11 cursor-pointer rounded-md bg-main px-8 py-3 text-sm font-medium text-on-main transition-colors duration-150 hover:bg-main-hover"
            onClick={() => setScreenSelected(2)}
          >
            Start a new project
          </button>
          <button
            type="button"
            className="min-h-11 cursor-pointer rounded-md px-6 py-2 text-sm font-medium text-text-secondary transition-colors duration-150 hover:text-text"
            onClick={handleSkip}
          >
            Skip for now
          </button>
        </div>
      </section>

      {/* Screen 2: Name */}
      <section className={"flex-col justify-center items-center w-full min-h-screen text-center animate-fade-in-up px-6 py-2 relative z-10 " + (screenSelected === 2 ? "flex" : "hidden")}>
        <h1 className="text-2xl xl:text-3xl font-semibold tracking-tight text-text mb-6">
          What are we building?
        </h1>

        <div className="relative group w-full max-w-xl">
          <input
            type="text"
            value={newProjectName}
            onChange={(e) => setNewProjectName(e.target.value)}
            required
            placeholder="e.g. Project Apollo"
            className="w-full bg-surface border border-border rounded-xl px-6 py-4 text-lg xl:text-xl text-white placeholder:text-text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main focus-visible:border-main transition-[background-color,border-color,color,opacity,transform,box-shadow] duration-300 shadow-inner"
          />
        </div>

        <div className="flex gap-4 mt-12">
          <button
            className="text-sm font-medium px-6 py-2.5 rounded-md border border-border bg-transparent text-text-secondary hover:bg-surface-hover hover:text-text transition-[background-color,border-color,color,opacity,transform,box-shadow] duration-200 cursor-pointer"
            type="button"
            onClick={() => setScreenSelected(1)}
          >
            Back
          </button>
          <button
            className="text-sm font-medium px-6 py-2.5 rounded-md bg-main text-on-main hover:bg-main-hover cursor-pointer transition-[background-color,border-color,color,opacity,transform,box-shadow] duration-200 disabled:brightness-80 disabled:cursor-not-allowed"
            type="button"
            disabled={!nameValid}
            onClick={() => setScreenSelected(3)}
          >
            Continue
          </button>
        </div>
      </section>

      {/* Screen 3: Description */}
      <section className={"flex-col justify-center items-center w-full min-h-screen text-center animate-fade-in px-6 py-2 relative z-10 " + (screenSelected === 3 ? "flex" : "hidden")}>
        <h1 className="text-3xl xl:text-5xl font-medium tracking-tight text-text mb-3">
          Describe your vision
        </h1>
        <p className="text-sm text-text-secondary mb-10">Optional. You can add or change it later.</p>

        <textarea
          value={newProjectDescription}
          onChange={(e) => setNewProjectDescription(e.target.value)}
          placeholder="Briefly explain the core objective of this project (optional)"
          className="w-full max-w-2xl bg-surface border border-border rounded-xl px-6 py-4 text-base xl:text-lg text-text placeholder:text-text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main focus-visible:border-main transition-[background-color,border-color,color,opacity,transform,box-shadow] duration-300 shadow-inner min-h-40 resize-none"
        />

        <div className="flex gap-4 mt-12">
          <button
            className="text-sm font-medium px-6 py-2.5 rounded-md border border-border bg-transparent text-text-secondary hover:bg-surface-hover hover:text-text transition-[background-color,border-color,color,opacity,transform,box-shadow] duration-200 cursor-pointer"
            type="button"
            onClick={() => setScreenSelected(2)}
          >
            Back
          </button>
          <button
            className="text-sm font-medium px-6 py-2.5 rounded-md bg-main text-on-main hover:bg-main-hover cursor-pointer transition-[background-color,border-color,color,opacity,transform,box-shadow] duration-200 disabled:opacity-50 disabled:hover:bg-main-hover disabled:cursor-not-allowed shadow-[0_0_15px_rgba(255,255,255,0.05)]"
            type="button"
            disabled={!nameValid}
            onClick={() => setScreenSelected(4)}
          >
            Continue
          </button>
        </div>
      </section>

      {/* Screen 4: Tags & Status */}
      <section className={"flex-col justify-center items-center w-full min-h-screen animate-fade-in-up px-6 py-2 relative z-10 " + (screenSelected === 4 ? "flex" : "hidden")}>
        <h1 className="text-3xl xl:text-5xl font-medium tracking-tight text-text mb-12 text-center">
          Details & Status
        </h1>

        <div className="flex flex-col gap-8 w-full max-w-xl">
          {/* Custom Status Selection */}
          <div className="w-full flex flex-col items-start gap-3 relative">
            <label className="text-sm font-medium text-text-secondary text-left">Project Status</label>
            
            {/* Trigger Button */}
            <button
              type="button"
              onClick={() => setIsStatusOpen(!isStatusOpen)}
              className="w-full flex items-center justify-between bg-surface border border-border rounded-lg px-4 py-3 text-white hover:bg-surface-hover transition-[background-color,border-color,color,opacity,transform,box-shadow] duration-200 group"
            >
              <div className="flex items-center gap-3">
                {/* Dynamic Status Icon */}
                <span className={`w-2 h-2 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.1)] ${
                  statusOptions.find(opt => opt.value === status)?.color || "bg-text-secondary"
                }`} />
                <span className="text-sm font-medium">{status}</span>
              </div>
              
              <svg 
                className={`w-4 h-4 text-text-secondary transition-transform duration-200 ${isStatusOpen ? 'rotate-180' : ''}`} 
                fill="none" stroke="currentColor" viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {/* Dropdown Menu */}
            {isStatusOpen && (
              <>
                {/* Overlay invisible para cerrar al hacer click fuera */}
                <div className="fixed inset-0 z-10" onClick={() => setIsStatusOpen(false)} />
                
                <div className="absolute top-[calc(100%+8px)] left-0 w-full bg-surface border border-border rounded-xl shadow-2xl overflow-hidden z-20 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-200">
                  <div className="p-1">
                    {statusOptions.map((option) => (
                      <button
                        type="button"
                        key={option.value}
                        onClick={() => {
                          setStatus(option.value);
                          setIsStatusOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-[background-color,border-color,color,opacity,transform,box-shadow] duration-150 ${
                          status === option.value 
                          ? 'bg-white/10 text-white' 
                          : 'text-text-secondary hover:bg-surface-hover hover:text-text'
                        }`}
                      >
                        <span className={`w-2 h-2 rounded-full ${option.color}`} />
                        <span className="flex-1 text-left">{option.label}</span>
                        {status === option.value && (
                          <svg className="h-4 w-4 text-main" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Tags Input */}
          <div className="w-full flex flex-col items-start gap-3">
            <label className="text-sm font-medium text-text-secondary">Labels</label>
            <div className="flex w-full gap-3">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
                  //Enter or comma adds the tag; spaces stay so tags can be multi-word
                  if (e.nativeEvent.isComposing) return;
                  if (e.key === "Enter" || e.key === ",") {
                    e.preventDefault();
                    addTag();
                  } else if (e.key === "Backspace" && tagInput.length === 0 && tags.length > 0) {
                    removeTag(tags[tags.length - 1]);
                  }
                }}
                placeholder="e.g. Frontend, Marketing"
                className="flex-1 bg-surface border border-border rounded-lg px-4 py-3 text-white placeholder:text-text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main focus-visible:border-main transition-[background-color,border-color,color,opacity,transform,box-shadow] duration-300"
              />
              <button
                type="button"
                onClick={addTag}
                disabled={tagInput.trim().length === 0}
                className="px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/5 text-white text-sm font-medium rounded-lg transition-[background-color,border-color,color,opacity,transform,box-shadow] duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add
              </button>
            </div>
            
            {/* Tag Pills */}
            <div className="flex flex-wrap gap-2 mt-2">
              {tags.map((tag) => (
                <span key={tag} className="bg-surface-hover border border-border px-3 py-1.5 rounded-full text-xs font-medium text-text flex items-center gap-2 hover:bg-surface-active transition-colors">
                  {tag}
                  <button type="button" aria-label={`Remove ${tag}`} onClick={() => removeTag(tag)} className="text-text-secondary hover:text-white transition-colors">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-4 mt-12">
          <button
            className="text-sm font-medium px-6 py-2.5 rounded-md border border-border bg-transparent text-text-secondary hover:bg-surface-hover hover:text-text transition-[background-color,border-color,color,opacity,transform,box-shadow] duration-200 cursor-pointer"
            type="button"
            onClick={() => setScreenSelected(3)}
          >
            Back
          </button>
          <button
            className="text-sm font-medium px-6 py-2.5 rounded-md bg-main text-on-main hover:bg-main-hover cursor-pointer transition-[background-color,border-color,color,opacity,transform,box-shadow] duration-200 disabled:opacity-50 disabled:hover:bg-main-hover disabled:cursor-not-allowed shadow-[0_0_15px_rgba(255,255,255,0.05)]"
            type="button"
            disabled={!nameValid}
            onClick={() => setScreenSelected(5)}
          >
            Review your project
          </button>
        </div>
      </section>

      {/* Screen 5: Review & Launch */}
      <section className={"flex-col justify-center items-center w-full min-h-screen animate-fade-in-up px-6 py-2 relative z-10 " + (screenSelected === 5 ? "flex" : "hidden")}>
        <div className="w-full max-w-2xl">
          <h1 className="text-3xl xl:text-5xl font-medium tracking-tight text-text mb-8 text-center">
            Ready to launch
          </h1>

          <div className="bg-surface border border-border rounded-2xl p-8 w-full shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold text-white tracking-tight">{newProjectName}</h2>
              <span className="px-3 py-1 rounded-full bg-surface-hover border border-border text-xs font-medium text-text flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-main"></span>
                {status}
              </span>
            </div>
            
            <p className="text-text-secondary text-sm leading-relaxed mb-8 pb-8 border-b border-border">
              {newProjectDescription.trim() || "No description"}
            </p>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-4">Labels</h3>
              <div className="flex flex-wrap gap-2">
                {tags.length > 0 ? tags.map((tag, i) => (
                  <span key={i} className="text-xs font-medium bg-surface-hover border border-border text-text px-2.5 py-1 rounded-md">
                    {tag}
                  </span>
                )) : <span className="text-xs text-text-secondary">No labels applied</span>}
              </div>
            </div>
          </div>

          <div className="flex justify-center gap-4 mt-10">
            <button
              className="text-sm font-medium px-6 py-2.5 rounded-md border border-border bg-transparent text-text-secondary hover:bg-surface-hover hover:text-text transition-[background-color,border-color,color,opacity,transform,box-shadow] duration-200 cursor-pointer disabled:hover:bg-surface-hover disabled:hover:text-text disabled:brightness-70 disabled:opacity-50 disabled:cursor-wait"
              type="button"
              disabled={disabled}
              onClick={() => setScreenSelected(4)}
            >
              Go Back
            </button>
            <button
              className="text-sm font-medium px-8 py-2.5 rounded-full bg-main text-on-main cursor-pointer hover:bg-main-hover disabled:hover:brightness-100 disabled:opacity-70 disabled:cursor-wait transition-[background-color,border-color,color,opacity,transform,box-shadow] duration-200 flex items-center gap-2"
              type="button"
              disabled={disabled || !user}
              onClick={handleCreateProject}
            >
              {disabled ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating...
                </>
              ) : (
                'Launch'
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Modern Progress Indicator */}
      <section className="w-full flex justify-center items-center gap-3 py-6 fixed bottom-0 left-1/2 -translate-x-1/2 z-20">
        {Array.from({ length: screens }, (_, index) => {
          const i = index + 1;
          return (
            <div
              key={i}
              className={
                "h-1 rounded-full transition-[background-color,border-color,color,opacity,transform,box-shadow] duration-500 " +
                (screenSelected === i ? "w-8 bg-white" : screenSelected > i ? "w-4 bg-white/30" : "w-2 bg-white/10")
              }
            />
          );
        })}
      </section>
    </div>
  );
}
