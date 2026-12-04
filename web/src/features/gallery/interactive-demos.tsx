"use client";

import { FileImage, Link2, MessageSquareText, Phone, QrCode } from "lucide-react";
import { useState } from "react";
import { SpiralProgress, type Stage } from "@/components/report/spiral-progress";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Dropzone } from "@/components/ui/dropzone";
import { TextArea, TextInput } from "@/components/ui/field";
import { Segmented } from "@/components/ui/segmented";
import { Tabs } from "@/components/ui/tabs";
import { ToastProvider, useToast } from "@/components/ui/toast";
import { Tooltip } from "@/components/ui/tooltip";

type Kind = "link" | "message" | "screenshot" | "qr" | "call";

const STAGES: Omit<Stage, "status">[] = [
  { key: "format", label: "Format & structure" },
  { key: "reputation", label: "Reputation lists" },
  { key: "patterns", label: "Scam patterns" },
  { key: "ai", label: "AI interpretation" },
];

function SpiralDemo() {
  const [step, setStep] = useState(-1);
  const [failAi, setFailAi] = useState(false);
  const stages: Stage[] = STAGES.map((s, i) => ({
    ...s,
    status:
      i < step
        ? failAi && s.key === "ai"
          ? "unavailable"
          : "done"
        : i === step
          ? failAi && s.key === "ai"
            ? "unavailable"
            : "running"
          : "pending",
  }));
  return (
    <div className="flex flex-col gap-4">
      <SpiralProgress stages={stages} />
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => setStep((s) => Math.min(s + 1, STAGES.length))}>
          Advance stage
        </Button>
        <Button variant="ghost" onClick={() => setStep(-1)}>
          Reset
        </Button>
        <label className="inline-flex items-center gap-2 text-sm text-ink-700">
          <input type="checkbox" checked={failAi} onChange={(e) => setFailAi(e.target.checked)} />
          Simulate AI step unavailable
        </label>
      </div>
      <SpiralProgress compact stages={stages} />
    </div>
  );
}

function ToastButtons() {
  const toast = useToast();
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="secondary" onClick={() => toast({ kind: "success", title: "Report saved" })}>
        Success toast
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toast({ kind: "error", title: "Couldn't save the report", body: "Please try again." })
        }
      >
        Error toast
      </Button>
    </div>
  );
}

export function InteractiveDemos() {
  const [kind, setKind] = useState<Kind>("link");
  const [msg, setMsg] = useState("");
  const [file, setFile] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <ToastProvider>
      <div className="flex flex-col gap-10">
        <div className="flex flex-col gap-3">
          <h3 className="font-semibold text-ink-900">Segmented control</h3>
          <Segmented<Kind>
            label="What are you checking?"
            value={kind}
            onValueChange={setKind}
            options={[
              { value: "link", label: "Link", icon: Link2 },
              { value: "message", label: "Message", icon: MessageSquareText },
              { value: "screenshot", label: "Screenshot", icon: FileImage },
              { value: "qr", label: "QR code", icon: QrCode },
              { value: "call", label: "Call", icon: Phone },
            ]}
          />
          <p className="text-sm text-ink-500">Selected: {kind}</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <TextInput label="Web address" placeholder="https://" help="Paste the full link you received." />
          <TextInput label="Web address (error)" defaultValue="htp:/broken" error="Please enter a valid web address." />
          <TextArea
            label="Message"
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            maxLength={5000}
            showCount
            help="Paste the message exactly as you received it."
          />
          <TextInput label="Disabled" disabled defaultValue="Not editable" />
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="font-semibold text-ink-900">Buttons</h3>
          <div className="flex flex-wrap items-center gap-2">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Delete</Button>
            <Button disabled>Disabled</Button>
            <Button
              loading={busy}
              onClick={() => {
                setBusy(true);
                window.setTimeout(() => setBusy(false), 1500);
              }}
            >
              Check this link
            </Button>
            <Button size="lg">Large</Button>
            <Tooltip content="Tooltips add detail; they never hold the only copy of it.">
              <Button variant="ghost">Hover me</Button>
            </Tooltip>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="font-semibold text-ink-900">Dropzone</h3>
          <Dropzone
            label="Upload a screenshot"
            accept={["image/png", "image/jpeg", "image/webp"]}
            maxBytes={5 * 1024 * 1024}
            disclosure="Demo only: nothing is uploaded from this gallery."
            onFile={(f) => setFile(`${f.name} (${Math.round(f.size / 1024)} KB)`)}
          />
          {file && <p className="text-sm text-ink-700">Picked: {file}</p>}
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="font-semibold text-ink-900">Dialog, sheet, toast</h3>
          <div className="flex flex-wrap gap-2">
            <Dialog
              title="Save this report?"
              description="Saved reports keep short quotes from what you checked."
              trigger={<Button variant="secondary">Open dialog</Button>}
            >
              <p className="text-ink-700">Dialog body content.</p>
            </Dialog>
            <Dialog title="Mobile sheet" variant="sheet" trigger={<Button variant="secondary">Open sheet</Button>}>
              <p className="text-ink-700">Docks to the bottom on small screens.</p>
            </Dialog>
            <ToastButtons />
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="font-semibold text-ink-900">Tabs</h3>
          <Tabs
            label="Report views"
            tabs={[
              { value: "summary", label: "Summary", content: <p className="text-ink-700">Plain-language view.</p> },
              { value: "technical", label: "Technical details", content: <p className="font-mono text-sm text-ink-700">engine=demo</p> },
            ]}
          />
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="font-semibold text-ink-900">Spiral progress</h3>
          <SpiralDemo />
        </div>
      </div>
    </ToastProvider>
  );
}
