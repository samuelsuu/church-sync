"use client";

import * as React from "react";
import {
  BellRing,
  Building2,
  CheckCircle2,
  CreditCard,
  ImageUp,
  Palette,
  Save,
  ShieldCheck,
  Smartphone,
  UploadCloud,
  UserCog,
  UserRound,
} from "lucide-react";
import { ProfileForm } from "@/components/settings/profile-form";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input, Label, Select, Switch, Textarea } from "@/components/ui/input";
import { SectionHeader } from "@/components/ui/section";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

const integrations = [
  {
    name: "Stripe",
    desc: "Card & ACH donations",
    icon: CreditCard,
    status: "Connected",
    color: "from-violet-500 to-fuchsia-500",
  },
  {
    name: "PayPal",
    desc: "International giving",
    icon: CreditCard,
    status: "Connected",
    color: "from-sky-500 to-cyan-500",
  },
  {
    name: "Mailchimp",
    desc: "Newsletters & campaigns",
    icon: BellRing,
    status: "Not connected",
    color: "from-amber-500 to-orange-500",
  },
  {
    name: "Twilio SMS",
    desc: "Text reminders & alerts",
    icon: Smartphone,
    status: "Connected",
    color: "from-rose-500 to-pink-500",
  },
  {
    name: "Zoom",
    desc: "Online services & meetings",
    icon: BellRing,
    status: "Not connected",
    color: "from-sky-600 to-indigo-500",
  },
  {
    name: "Google Workspace",
    desc: "Team email & calendars",
    icon: UserCog,
    status: "Connected",
    color: "from-emerald-500 to-teal-500",
  },
];

const roles = [
  {
    role: "Lead Pastor",
    members: 2,
    perms: ["Full access", "Billing", "Workspace settings"],
  },
  {
    role: "Finance team",
    members: 4,
    perms: ["Donations", "Reports", "Exports"],
  },
  {
    role: "Department heads",
    members: 8,
    perms: ["Members", "Events", "Attendance"],
  },
  {
    role: "Media team",
    members: 6,
    perms: ["Sermons", "Branding"],
  },
  {
    role: "Volunteers",
    members: 64,
    perms: ["Check-in", "Profile"],
  },
];

const brandPalettes = [
  { name: "Royal Purple", from: "from-violet-600", to: "to-indigo-600" },
  { name: "Cathedral Gold", from: "from-amber-500", to: "to-orange-500" },
  { name: "Sapphire", from: "from-sky-500", to: "to-blue-700" },
  { name: "Olive Branch", from: "from-emerald-500", to: "to-teal-600" },
  { name: "Sanctuary", from: "from-rose-500", to: "to-pink-600" },
  { name: "Midnight", from: "from-slate-800", to: "to-slate-950" },
];

export default function SettingsPage() {
  const [palette, setPalette] = React.useState(brandPalettes[0].name);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Workspace"
        title="Settings"
        description="Configure ChurchSync for Mount Olive — profile, branding, payments, roles, and notifications."
        actions={
          <Button variant="primary">
            <Save className="h-4 w-4" />
            Save changes
          </Button>
        }
      />

      <Tabs defaultValue="account">
        <TabsList className="flex-wrap">
          <TabsTrigger value="account">
            <UserRound className="h-3.5 w-3.5" />
            My account
          </TabsTrigger>
          <TabsTrigger value="profile">
            <Building2 className="h-3.5 w-3.5" />
            Church profile
          </TabsTrigger>
          <TabsTrigger value="branding">
            <Palette className="h-3.5 w-3.5" />
            Branding
          </TabsTrigger>
          <TabsTrigger value="integrations">
            <CreditCard className="h-3.5 w-3.5" />
            Integrations
          </TabsTrigger>
          <TabsTrigger value="roles">
            <ShieldCheck className="h-3.5 w-3.5" />
            Roles
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <BellRing className="h-3.5 w-3.5" />
            Notifications
          </TabsTrigger>
        </TabsList>

        <TabsContent value="account" className="mt-5 space-y-4">
          <ProfileForm />
        </TabsContent>

        <TabsContent value="profile" className="mt-5 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Church profile</CardTitle>
              <CardDescription>
                Public information shown on receipts, invites, and the public
                giving page.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Church name</Label>
                <Input defaultValue="Mount Olive Cathedral" />
              </div>
              <div className="space-y-1.5">
                <Label>Primary contact email</Label>
                <Input defaultValue="hello@mountolive.org" />
              </div>
              <div className="space-y-1.5">
                <Label>Primary phone</Label>
                <Input defaultValue="+1 (555) 020-1410" />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Address</Label>
                <Input defaultValue="1840 Hillside Way, Charlotte NC 28210" />
              </div>
              <div className="space-y-1.5">
                <Label>Time zone</Label>
                <Select defaultValue="ET">
                  <option value="ET">Eastern (ET)</option>
                  <option value="CT">Central (CT)</option>
                  <option value="MT">Mountain (MT)</option>
                  <option value="PT">Pacific (PT)</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Currency</Label>
                <Select defaultValue="USD">
                  <option>USD</option>
                  <option>EUR</option>
                  <option>GBP</option>
                  <option>NGN</option>
                </Select>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>About</Label>
                <Textarea
                  rows={3}
                  defaultValue="Mount Olive Cathedral is a multi-generational community in Charlotte, NC. We exist to make disciples of Jesus, serve our neighbors, and send the next generation."
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="branding" className="mt-5 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Brand & identity</CardTitle>
              <CardDescription>
                Your logo and palette appear across receipts, kiosks, and the
                member portal.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-5 sm:grid-cols-[auto_1fr] sm:items-center">
                <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent shadow-soft">
                  <span className="text-xl font-bold text-white">MO</span>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Workspace logo</p>
                  <p className="text-xs text-muted-foreground">
                    PNG, SVG, or JPG · 512×512 recommended · max 2MB.
                  </p>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <ImageUp className="h-3.5 w-3.5" />
                      Upload new
                    </Button>
                    <Button variant="ghost" size="sm">
                      Remove
                    </Button>
                  </div>
                </div>
              </div>

              <div>
                <Label className="mb-2 block">Brand palette</Label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                  {brandPalettes.map((p) => {
                    const active = palette === p.name;
                    return (
                      <button
                        key={p.name}
                        type="button"
                        onClick={() => setPalette(p.name)}
                        className={cn(
                          "relative overflow-hidden rounded-2xl border p-3 text-left transition-all",
                          active
                            ? "border-primary shadow-soft"
                            : "border-border hover:border-primary/40",
                        )}
                      >
                        <div
                          className={cn(
                            "h-10 w-full rounded-xl bg-gradient-to-br",
                            p.from,
                            p.to,
                          )}
                        />
                        <p className="mt-2 text-xs font-semibold">{p.name}</p>
                        {active && (
                          <CheckCircle2 className="absolute right-2 top-2 h-4 w-4 text-primary" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-dashed border-border bg-surface-muted/40 p-6 text-center">
                <UploadCloud className="mx-auto h-7 w-7 text-muted-foreground" />
                <p className="mt-2 text-sm font-medium">
                  Drop a hero image to brand your public giving page
                </p>
                <p className="text-xs text-muted-foreground">
                  1920×640 recommended · JPG or PNG
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="integrations" className="mt-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {integrations.map((it) => {
              const Icon = it.icon;
              const connected = it.status === "Connected";
              return (
                <Card key={it.name} interactive>
                  <CardHeader className="flex-row items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div
                        className={cn(
                          "flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-soft",
                          it.color,
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{it.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {it.desc}
                        </p>
                      </div>
                    </div>
                    <Badge variant={connected ? "success" : "default"}>
                      {it.status}
                    </Badge>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <Button
                      variant={connected ? "outline" : "primary"}
                      size="sm"
                      className="w-full"
                    >
                      {connected ? "Manage" : "Connect"}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="roles" className="mt-5">
          <Card>
            <CardHeader>
              <CardTitle>Role permissions</CardTitle>
              <CardDescription>
                Five role tiers across {roles.reduce((s, r) => s + r.members, 0)}{" "}
                people. Click a role to refine access.
              </CardDescription>
            </CardHeader>
            <CardContent className="divide-y divide-border">
              {roles.map((r) => (
                <div
                  key={r.role}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                      <UserCog className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{r.role}</p>
                      <p className="text-xs text-muted-foreground">
                        {r.members} {r.members === 1 ? "person" : "people"}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {r.perms.map((p) => (
                      <Badge key={p} variant="outline">
                        {p}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Avatar name={r.role + "1"} size="xs" />
                    <Button variant="outline" size="sm">
                      Edit
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="mt-5">
          <Card>
            <CardHeader>
              <CardTitle>Notification preferences</CardTitle>
              <CardDescription>
                Choose which signals show up in your inbox and how you're paged.
              </CardDescription>
            </CardHeader>
            <CardContent className="divide-y divide-border">
              {[
                {
                  title: "New donation alerts",
                  desc: "Every gift above a threshold pings the finance channel.",
                  on: true,
                },
                {
                  title: "Member milestones",
                  desc: "Baptisms, anniversaries, and 1-year-since-joining moments.",
                  on: true,
                },
                {
                  title: "Event RSVP digests",
                  desc: "Daily summary of new sign-ups across all events.",
                  on: false,
                },
                {
                  title: "Weekly health reports",
                  desc: "Auto-generated dashboard PDF every Monday morning.",
                  on: true,
                },
                {
                  title: "Security & sign-in alerts",
                  desc: "New device or unusual location sign-in attempts.",
                  on: true,
                },
              ].map((p) => (
                <div
                  key={p.title}
                  className="flex items-start justify-between gap-4 py-4"
                >
                  <div>
                    <p className="text-sm font-semibold">{p.title}</p>
                    <p className="text-xs text-muted-foreground">{p.desc}</p>
                  </div>
                  <Switch defaultChecked={p.on} />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
