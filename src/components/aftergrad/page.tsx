import { getRouteApi } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDownToLine, ArrowRight, Bell, Bookmark, Bot, Check, GraduationCap, Search, SlidersHorizontal, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { UNIVERSITIES, SCHOLARSHIPS, ZMW_PER_USD, daysUntil } from "@/lib/aftergrad/data";
import { matchUniversities, checkScholarships } from "@/lib/aftergrad/match";
import { nextSteps, kwacha, semesterFee, yearlyCost, universityKey, scholarshipKey, withinReminderWindow } from "@/lib/aftergrad/workspace";
import { downloadReport } from "@/lib/aftergrad/pdf";
import { useWorkspace } from "./use-workspace";
import { CourseExplorer, Preparation } from "./preparation";
import { Asap } from "./asap";
import { Field, NumberField, Options, Tag, UniversityCard, ScholarshipCard, itemClass, muted } from "./catalog";

const route = getRouteApi("/after-graduation");
const tools = ["Course Explorer", "Application Tracker", "Document Vault", "Essay Helper", "Career Roadmap", "CV Builder", "Interview Practice", "Gap-year Work", "Study Cost Calculator", "Parent Mode", "Success Stories"];
const locationOptions = ["All countries", ...new Set([...UNIVERSITIES, ...SCHOLARSHIPS].map((u) => u.country))];

export function AfterGraduation() {
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const { account, workspace, save, requireAccount, pending, readFailed } = useWorkspace();
  const [profile, setProfile] = useState(workspace.profile);
  const [profileReady, setProfileReady] = useState(false);
  const [quiz, setQuiz] = useState(false);
  const [costs, setCosts] = useState(workspace.costs);
  const [compared, setCompared] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [asapOpen, setAsapOpen] = useState(false);
  const [asapPrompt, setAsapPrompt] = useState("");
  const [exporting, setExporting] = useState(false);
  const [online, setOnline] = useState(true);
  const notified = useRef(new Set<string>());
  useEffect(() => { setProfile(workspace.profile); setProfileReady(workspace.profileComplete); }, [workspace.profile, workspace.profileComplete, account]);
  useEffect(() => { setCosts(workspace.costs); }, [workspace.costs, account]);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update(); window.addEventListener("online", update); window.addEventListener("offline", update);
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); };
  }, []);

  const scholarshipTab = search.tab === "scholarships";
  const shortlist = search.view === "saved";
  const activeTool = tools.includes(search.tool ?? "") ? search.tool : undefined;
  const patch = (changes: Partial<typeof search>) => void navigate({ search: (prev) => ({ ...prev, ...changes }), replace: true });
  const query = (search.q ?? "").trim().toLowerCase();
  const ranked = useMemo(() => matchUniversities(profile, UNIVERSITIES, ZMW_PER_USD), [profile]);
  const scholarships = useMemo(() => checkScholarships(profile, SCHOLARSHIPS), [profile]);
  const filteredUniversities = ranked.filter(({ uni: u }) =>
    (!query || `${u.name} ${u.short} ${u.city} ${u.courses.join(" ")}`.toLowerCase().includes(query)) &&
    (!search.country || u.country === search.country) &&
    (!search.course || u.courses.some((c) => c.toLowerCase().includes(search.course!.toLowerCase()))) &&
    (!search.type || u.type === search.type) && (!search.intake || u.intakes.some((i) => i === search.intake)) &&
    (search.budget === undefined || semesterFee(u) <= Math.max(0, search.budget)) &&
    (!shortlist || workspace.saved.includes(universityKey(u.id)))
  );
  const filteredScholarships = scholarships.filter(({ sch: s }) =>
    (!query || `${s.name} ${s.provider} ${s.country}`.toLowerCase().includes(query)) &&
    (!search.country || s.country === search.country) && (!search.category || s.category === search.category) &&
    (!search.coverage || s.coverage === search.coverage) && (!shortlist || workspace.saved.includes(scholarshipKey(s.id)))
  );
  const due = SCHOLARSHIPS.filter((s) => workspace.reminders.includes(s.id) && withinReminderWindow(daysUntil(s.deadline)));
  useEffect(() => {
    if (!account || typeof Notification === "undefined" || Notification.permission !== "granted") return;
    for (const s of due) if (!notified.current.has(s.id)) {
      notified.current.add(s.id);
      new Notification("KIT AI application reminder", { body: `${s.name}: estimated deadline ${s.deadline}. Check the official provider.`, tag: `kitai-${s.id}` });
    }
  }, [account, due]);

  function openAsap(prompt = "") { setAsapPrompt(prompt); setAsapOpen(true); }
  const opportunityName = (key: string) => key.startsWith("u:") ? UNIVERSITIES.find((u) => universityKey(u.id) === key)?.name ?? key : SCHOLARSHIPS.find((s) => scholarshipKey(s.id) === key)?.name ?? key;
  async function toggleSave(key: string) {
    const saved = workspace.saved.includes(key) ? workspace.saved.filter((s) => s !== key) : [...workspace.saved, key];
    if (await save({ saved })) toast.success(saved.includes(key) ? "Saved to your shortlist for offline viewing." : "Removed from shortlist.");
  }
  async function track(key: string) {
    if (await save({ stages: { ...workspace.stages, [key]: workspace.stages[key] ?? "To Apply" } })) { patch({ tool: "Application Tracker" }); toast.success("Added to application tracker."); }
  }
  async function remind(id: string) {
    if (!requireAccount()) return;
    const removing = workspace.reminders.includes(id);
    if (!removing && typeof Notification !== "undefined" && Notification.permission === "default") await Notification.requestPermission();
    if (await save({ reminders: removing ? workspace.reminders.filter((r) => r !== id) : [...workspace.reminders, id] })) toast.success(removing ? "Reminder removed." : "In-app reminder saved. Browser notifications work while KIT AI is open, if allowed.");
  }
  function compare(id: string) {
    if (compared.includes(id)) setCompared(compared.filter((x) => x !== id));
    else if (compared.length < 3) setCompared([...compared, id]);
    else toast.info("Compare up to three universities at a time.");
  }
  async function addTasks() {
    const tasks = nextSteps.filter((text) => !workspace.tasks.some((t) => t.text === text)).map((text) => ({ text, done: false }));
    if (await save({ tasks: [...workspace.tasks, ...tasks] })) { toast.success("Checklist added to your tracker."); patch({ tool: "Application Tracker" }); }
  }
  function validProfile() { return Number.isFinite(profile.points) && profile.points >= 6 && profile.points <= 54 && [profile.budgetZMW, profile.incomeZMW, profile.age].every((n) => Number.isFinite(n) && n >= 0); }
  async function report(parent = false) {
    if (!validProfile() || !Object.values(costs).every((n) => Number.isFinite(n) && n >= 0)) { toast.error("Enter valid results and costs first."); setQuiz(true); return; }
    setExporting(true);
    try {
      await downloadReport(parent ? "My family education report" : "My after-graduation plan", parent ? "kit-ai-parent-report.pdf" : "kit-ai-graduation-plan.pdf", [
        { title: "Student goals", lines: [`Course / career: ${profile.course || profile.career}`, `Best-six points: ${profile.points}; subjects: ${profile.subjects.join(", ")}`, `Budget: ${kwacha(profile.budgetZMW)} per semester; location: ${profile.country}; ${profile.mode}; ${profile.intake} intake`, profileReady ? "Based on your quiz answers." : "Based on sample profile values: complete the matcher to personalize this report."] },
        { title: "Recommended universities (estimated matches)", lines: ranked.slice(0, 3).flatMap(({ uni: u, score, tier, reasons }) => [`${u.name} - ${tier} (${score}%); ${kwacha(semesterFee(u))} / semester`, ...reasons, `Estimated deadline: ${u.deadline}; ${u.website}`]) },
        { title: "Scholarships to explore (not confirmed eligibility)", lines: scholarships.filter((s) => s.eligible).slice(0, 5).flatMap(({ sch: s }) => [s.name, `${s.amount}; estimated deadline ${s.deadline}`, ...s.requirements, s.website]) },
        { title: "Estimated study costs", lines: [`Tuition: ${kwacha(costs.tuition)} / year`, `Accommodation: ${kwacha(costs.accommodation)} / month; transport: ${kwacha(costs.transport)} / month; food: ${kwacha(costs.food)} / month`, `Yearly total: ${kwacha(yearlyCost(costs))}`, `Exchange rate estimate: ${ZMW_PER_USD} ZMW per US dollar.`] },
        { title: "Application checklist and personalized next steps", lines: [...nextSteps, `Confirm specific requirements for ${profile.course || profile.career} before applying.`, "Documents: NRC, Grade 12 results, passport photo, recommendation letter, personal statement.", ...workspace.tasks.map((t) => `${t.done ? "Done" : "To do"}: ${t.text}`)] },
        { title: "Important information", lines: ["Listings, eligibility scores, deadlines, fees and example awards are unverified. They are planning guidance, not admissions or funding decisions. Always verify with official universities and scholarship providers.", "KIT AI (c) Josiah Brian Chirambo"] },
      ]);
    } catch { toast.error("Could not generate your report. Please try again."); }
    finally { setExporting(false); }
  }

  return <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
    <div className="mb-7 flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground"><GraduationCap className="size-4" /> KIT AI / Your next chapter</div>
    <section className="mb-9 grid items-end gap-6 lg:grid-cols-[1fr_auto]"><div><h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">After Graduation<span className="text-muted-foreground">.</span></h1><p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">Your ambitions don’t end at Grade 12. Find your university, explore funding, and take the next step with confidence.</p></div><div className="flex flex-wrap gap-2"><Button size="lg" disabled={exporting} onClick={() => void report()}><ArrowDownToLine className="size-4" />{exporting ? "Preparing…" : "Generate My Plan"}</Button><Button variant="outline" size="lg" onClick={() => { setQuiz(true); }}>Find my matches <ArrowRight className="size-4" /></Button></div></section>
    <div className="mb-6 grid gap-2 sm:grid-cols-3">{[
      { label: "University options", value: `${UNIVERSITIES.length}`, detail: "Zambia & beyond" },
      { label: "Funding opportunities", value: `${SCHOLARSHIPS.length}`, detail: "Explore your possibilities" },
      { label: "Your saved options", value: `${workspace.saved.length}`, detail: account ? "Private to your account" : "Sign in to save your shortlist" },
    ].map(({ label, value, detail }) => <div key={label} className="rounded-lg border border-border px-5 py-4"><p className="text-xs text-muted-foreground">{label}</p><div className="mt-1 flex items-baseline gap-3"><span className="text-2xl font-semibold">{value}</span><span className="text-xs text-muted-foreground">{detail}</span></div></div>)}</div>
    <div className="mb-6 rounded-lg bg-muted/60 px-4 py-3 text-xs leading-relaxed text-muted-foreground"><strong className="text-foreground">A starting point, not a guarantee.</strong> Fees, deadlines and entry criteria are unverified estimates; some funding listings are illustrative examples. Match percentages are planning scores, not acceptance chances. Always check the official website before applying. {!online && <strong className="block mt-1">Offline: browse cached listings. Saving, uploads and ASAP need internet.</strong>}{readFailed && <span className="block">Your saved planner could not load. Reconnect before editing.</span>}</div>
    {due.length > 0 && <div role="status" className="mb-5 rounded-lg border border-border p-4 text-sm"><div className="mb-2 flex items-center gap-2 font-semibold"><Bell className="size-4" />Upcoming estimated deadlines</div>{due.map((s) => <p key={s.id}>{s.name}: {daysUntil(s.deadline)} days. Verify with the provider.</p>)}</div>}
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3"><div role="tablist" aria-label="After Graduation sections" className="flex gap-1 rounded-lg bg-muted p-1"><Button role="tab" aria-selected={!scholarshipTab} variant={!scholarshipTab ? "default" : "ghost"} onClick={() => patch({ tab: undefined, country: undefined, view: undefined })}>Universities For You</Button><Button role="tab" aria-selected={scholarshipTab} variant={scholarshipTab ? "default" : "ghost"} onClick={() => patch({ tab: "scholarships", country: undefined, view: undefined })}>Scholarships</Button></div><Button variant={shortlist ? "default" : "outline"} size="sm" aria-pressed={shortlist} onClick={() => { if (requireAccount()) patch({ view: shortlist ? undefined : "saved" }); }}><Bookmark className="size-4" />My Shortlist</Button></div>
    <section aria-label="Opportunity filters" className="mb-6 space-y-3"><div className="relative"><Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" /><Input className="h-10 pl-10" aria-label="Search university or scholarship" placeholder="Search university or scholarship..." value={search.q ?? ""} onChange={(e) => patch({ q: e.target.value || undefined })} /></div><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"><Options label="Country" options={locationOptions} value={search.country ?? "All countries"} change={(v) => patch({ country: v === "All countries" ? undefined : v })} />{scholarshipTab ? <><Options label="Category" options={["All categories", ...new Set(SCHOLARSHIPS.map((s) => s.category))]} value={search.category ?? "All categories"} change={(v) => patch({ category: v === "All categories" ? undefined : v })} /><Options label="Coverage" options={["Any coverage", "Full", "Partial", "Tuition Only"]} value={search.coverage ?? "Any coverage"} change={(v) => patch({ coverage: v === "Any coverage" ? undefined : v })} /><Button className="self-end" variant="outline" onClick={() => setQuiz(true)}><SlidersHorizontal className="size-4" />Check eligibility</Button></> : <><Field label="Course"><Input placeholder="e.g. Medicine" value={search.course ?? ""} onChange={(e) => patch({ course: e.target.value || undefined })} /></Field><Options label="Institution" options={["Public & private", "Public", "Private"]} value={search.type ?? "Public & private"} change={(v) => patch({ type: v === "Public & private" ? undefined : v })} /><Options label="Intake" options={["Any intake", "January", "July", "September"]} value={search.intake ?? "Any intake"} change={(v) => patch({ intake: v === "Any intake" ? undefined : v })} /><Field label="Max semester tuition (ZMW)"><Input type="number" min={0} placeholder="Any budget" value={search.budget ?? ""} onChange={(e) => patch({ budget: e.target.value === "" ? undefined : e.target.valueAsNumber })} /></Field></>}</div><div className="flex items-center justify-between gap-2"><p className="text-xs text-muted-foreground">{profileReady ? "Personalized from your quiz answers" : "Browsing all options · complete the matcher for personalized results"}</p><Button variant="ghost" size="sm" onClick={() => void navigate({ search: { tab: search.tab }, replace: true })}>Reset filters</Button></div></section>
    {compared.length > 0 && !scholarshipTab && <div className="mb-4 flex flex-wrap items-center gap-2"><Button variant="outline" disabled={compared.length < 2} onClick={() => setCompareOpen(true)}>Compare selected ({compared.length}/3)</Button><Button variant="ghost" size="sm" onClick={() => setCompared([])}>Clear selection</Button></div>}
    <section aria-label={scholarshipTab ? "Scholarship results" : "University results"} className="space-y-5">{!scholarshipTab ? <><h2 className="text-xl font-semibold">{shortlist ? "Your university shortlist" : profileReady ? "Your university matches" : "Explore universities"} <span className="text-sm font-normal text-muted-foreground">({filteredUniversities.length})</span></h2><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{filteredUniversities.map((m) => <UniversityCard key={m.uni.id} university={m.uni} match={profileReady ? m : undefined} saved={workspace.saved.includes(universityKey(m.uni.id))} compared={compared.includes(m.uni.id)} onSave={() => void toggleSave(universityKey(m.uni.id))} onTrack={() => void track(universityKey(m.uni.id))} onCompare={() => compare(m.uni.id)} busy={pending} />)}</div>{filteredUniversities.length === 0 && <p className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">No universities match. Try another course or reset your filters.</p>}</> : <>{(profileReady ? [true, false] : [undefined]).map((eligible) => {
      const group = eligible === undefined ? filteredScholarships : filteredScholarships.filter((s) => s.eligible === eligible);
      return <div key={String(eligible)} className="space-y-4"><h2 className="text-xl font-semibold">{eligible === undefined ? "Explore scholarships" : eligible ? "Eligible Scholarships" : "Almost Eligible / Requirements to check"} <span className="text-sm font-normal text-muted-foreground">({group.length})</span></h2>{eligible === true && <p className={muted}>Meets the demo criteria checked here, not a confirmation of eligibility. Admission, documents and provider-specific criteria still apply.</p>}<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{group.map(({ sch: s, missing }) => <ScholarshipCard key={s.id} scholarship={s} missing={profileReady ? missing : undefined} saved={workspace.saved.includes(scholarshipKey(s.id))} reminded={workspace.reminders.includes(s.id)} onSave={() => void toggleSave(scholarshipKey(s.id))} onTrack={() => void track(scholarshipKey(s.id))} onRemind={() => void remind(s.id)} busy={pending} />)}</div>{group.length === 0 && <p className="rounded-lg border border-dashed border-border p-8 text-center text-muted-foreground">No scholarships in this group. Adjust your filters or profile.</p>}</div>;
    })}</>}</section>
    <section className="mt-12 border-t border-border pt-8"><div className="mb-5 flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted"><GraduationCap className="size-5" /></span><div><h2 className="text-xl font-semibold">Make your next move.</h2><p className={muted}>Practical tools for applications, study costs and life after school.</p></div></div><div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{tools.map((tool) => <Button key={tool} variant="outline" className="h-12 justify-between" onClick={() => patch({ tool })}>{tool}<ArrowRight className="size-4" /></Button>)}</div></section>
    <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-muted p-5"><div><p className="font-semibold">Not sure where to start?</p><p className={muted}>ASAP can help you break the journey into small steps.</p></div><Button onClick={() => openAsap()}>Talk to ASAP <Bot className="size-4" /></Button></div>
    <Dialog open={quiz} onOpenChange={setQuiz}><DialogContent className="max-h-[90dvh] max-w-2xl overflow-y-auto"><DialogHeader><DialogTitle>Your next-chapter profile</DialogTitle><DialogDescription>Answer once to match universities and check scholarship criteria. Values shown initially are examples. Preview without an account; sign in only to save.</DialogDescription></DialogHeader><form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (validProfile()) { setProfileReady(true); setQuiz(false); toast.success("Your matches are ready."); } }}><div className="grid gap-3 sm:grid-cols-2"><NumberField label="ECZ best-six points (6–54, lower is better)" value={profile.points} min={6} max={54} change={(v) => setProfile({ ...profile, points: v })} /><Field label="Grade 12 subjects (comma-separated)"><Input value={profile.subjects.join(", ")} maxLength={300} onChange={(e) => setProfile({ ...profile, subjects: e.target.value.split(",").map((s) => s.trim()) })} /></Field><Field label="Favourite subject"><Input value={profile.favourite} maxLength={100} onChange={(e) => setProfile({ ...profile, favourite: e.target.value })} /></Field><Field label="Dream career"><Input value={profile.career} maxLength={120} onChange={(e) => setProfile({ ...profile, career: e.target.value })} /></Field><Field label="Preferred degree or course"><Input placeholder="e.g. Medicine" maxLength={120} value={profile.course} onChange={(e) => setProfile({ ...profile, course: e.target.value })} /></Field><NumberField label="Budget per semester (ZMW)" value={profile.budgetZMW} change={(v) => setProfile({ ...profile, budgetZMW: v })} /><Field label="Preferred country or city"><Input value={profile.country} maxLength={120} onChange={(e) => setProfile({ ...profile, country: e.target.value })} /></Field><Options label="Study mode" options={["On-campus", "Distance", "Online"]} value={profile.mode} change={(v) => setProfile({ ...profile, mode: v })} /><Options label="Preferred intake" options={["January", "July", "September"]} value={profile.intake} change={(v) => setProfile({ ...profile, intake: v })} /><NumberField label="Age" value={profile.age} min={1} max={120} change={(v) => setProfile({ ...profile, age: v })} /><Options label="Nationality" options={["Zambian", "African", "Other"]} value={profile.nationality} change={(v) => setProfile({ ...profile, nationality: v as typeof profile.nationality })} /><NumberField label="Family monthly income (ZMW)" value={profile.incomeZMW} change={(v) => setProfile({ ...profile, incomeZMW: v })} /></div><div className="flex flex-wrap gap-4 text-sm"><label className="flex items-center gap-2"><input type="checkbox" checked={profile.female} onChange={(e) => setProfile({ ...profile, female: e.target.checked })} />Check women-only awards</label><label className="flex items-center gap-2"><input type="checkbox" checked={profile.vulnerable} onChange={(e) => setProfile({ ...profile, vulnerable: e.target.checked })} />Orphan or vulnerable student support</label></div><div className="flex flex-wrap gap-2"><Button type="submit" disabled={!validProfile()}>Show my recommendations <Check className="size-4" /></Button><Button variant="outline" type="button" disabled={pending || !validProfile()} onClick={() => void save({ profile, profileComplete: true }).then((ok) => { if (ok) { setProfileReady(true); setQuiz(false); toast.success("Academic profile saved."); } })}>Save profile</Button></div></form></DialogContent></Dialog>
    <Dialog open={compareOpen} onOpenChange={setCompareOpen}><DialogContent className="max-h-[90dvh] max-w-4xl overflow-y-auto"><DialogHeader><DialogTitle>Compare universities</DialogTitle><DialogDescription>Estimated figures — confirm the latest requirements and fees on official sites.</DialogDescription></DialogHeader><div className="overflow-x-auto"><table className="w-full min-w-[600px] text-left text-sm"><thead><tr><th className="p-3">At a glance</th>{compared.map((id) => <th className="p-3" key={id}>{UNIVERSITIES.find((u) => u.id === id)?.name}</th>)}</tr></thead><tbody>{["Location", "Semester fees", "Courses", "Entry requirements", "Intake", "Study modes", "Estimated deadline"].map((label) => <tr className="border-t border-border" key={label}><th className="p-3 align-top">{label}</th>{compared.map((id) => { const u = UNIVERSITIES.find((u) => u.id === id); if (!u) return <td key={id} />; const value = label === "Location" ? `${u.city}, ${u.country}` : label === "Semester fees" ? kwacha(semesterFee(u)) : label === "Courses" ? u.courses.join(", ") : label === "Entry requirements" ? u.requirements : label === "Intake" ? u.intakes.join(", ") : label === "Study modes" ? u.modes.join(", ") : u.deadline; return <td className="p-3 align-top" key={id}>{value}</td>; })}</tr>)}</tbody></table></div></DialogContent></Dialog>
    <Dialog open={Boolean(activeTool)} onOpenChange={(open) => { if (!open) patch({ tool: undefined }); }}><DialogContent className="max-h-[90dvh] max-w-3xl overflow-y-auto"><DialogHeader><DialogTitle>{activeTool}</DialogTitle><DialogDescription>Plan at your own pace. Saved progress and documents are private to your account.</DialogDescription></DialogHeader>{activeTool === "Course Explorer" ? <CourseExplorer filter={(course) => patch({ tab: undefined, course, tool: undefined })} /> : <Preparation tool={activeTool ?? ""} workspace={workspace} account={account} pending={pending} save={save} requireAccount={requireAccount} openAsap={(prompt) => { patch({ tool: undefined }); openAsap(prompt); }} costs={costs} setCosts={setCosts} report={(parent) => void report(parent)} opportunityName={opportunityName} />}</DialogContent></Dialog>
    {asapOpen ? <Asap workspace={{ ...workspace, profile }} profileReady={profileReady} prompt={asapPrompt} onClose={() => setAsapOpen(false)} addTasks={() => void addTasks()} /> : <Button className="fixed bottom-20 right-4 z-30 shadow-lg lg:bottom-6" onClick={() => openAsap()}><Bot className="size-4" />Ask ASAP</Button>}
  </div>;
}
