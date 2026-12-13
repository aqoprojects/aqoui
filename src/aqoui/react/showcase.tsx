"use client";
import { useState, type ReactNode } from "react";
import { aqoSample } from "../core/foundation";
import { aqoSocialProviders, aqoStores, type AqoButtonVariant, type AqoSocialProvider, type AqoStore } from "../core/styles";
import { AqoAvatar, AqoAvatarGroup, AqoAvatarProfile } from "./avatar";
import { AqoBadge, AqoBadgeGroup } from "./badge";
import { AqoButton, AqoButtonClose, AqoButtonSocial, AqoButtonSocialGroup, AqoStoreBadge } from "./button";
import { AqoButtonGroup, AqoButtonGroupItem } from "./button-group";
import { AqoCheckbox } from "./checkbox";
import { AqoContextMenu, AqoDropdown, AqoDropdownDivider, AqoDropdownHeader, AqoDropdownItem, type AqoDropdownEntry } from "./dropdown";
import { AqoInput, AqoInputCode, AqoInputFile, AqoInputTags, AqoInputTextarea } from "./input";
import { AqoProgress, AqoProgressCircle } from "./progress";
import { AqoRadio, AqoRadioCard, AqoRadioGroup } from "./radio";
import { AqoSelect, AqoSelectItem, type AqoSelectOption, type AqoSelectParams } from "./select";
import { AqoToggleShowcase } from "./toggle";
import { AqoTooltipShowcase } from "./tooltip";
import { AqoSliderShowcase } from "./slider";
import { AqoTagShowcase } from "./tag";
import { AqoTextEditorShowcase } from "./text-editor";




const people = aqoSample.people;
const Page = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="mx-auto max-w-5xl space-y-8 p-4 sm:p-8">
    <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
    {children}
  </div>
);
const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="space-y-3">
    <h3 className="font-mono text-sm text-slate-600">{title}</h3>
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-aqo-300 p-4">{children}</div>
  </section>
);

/* ── Avatar ── */
const avatarSizes = ["xs", "sm", "md", "lg", "xl", "2xl"] as const;
export function AqoAvatarShowcase() {
  return (
    <Page title="Avatar">
      <Section title="AqoAvatar · photo">{avatarSizes.map((size) => <AqoAvatar key={size} size={size} images={{ main: people[0].photo }} texts={{ name: people[0].name }} />)}</Section>
      <Section title="AqoAvatar · initials">{avatarSizes.map((size) => <AqoAvatar key={size} size={size} texts={{ name: people[1].name }} />)}</Section>
      <Section title="AqoAvatar · placeholder icon + square logo">
        {avatarSizes.map((size) => <AqoAvatar key={size} size={size} />)}
        <AqoAvatar size="lg" shape="square" icons={{ placeholder: "building-2" }} />
      </Section>
      <Section title="AqoAvatar · status + verified">
        <AqoAvatar size="xl" texts={{ name: people[2].name }} status="online" />
        <AqoAvatar size="xl" texts={{ name: people[3].name }} status="offline" />
        <AqoAvatar size="xl" images={{ main: people[4].photo }} verified />
      </Section>
      <Section title="AqoAvatarGroup">
        <AqoAvatarGroup max={4} addButton avatars={people.map((p) => ({ images: { main: p.photo }, texts: { name: p.name } }))} />
        <AqoAvatarGroup size="lg" max={3} avatars={people.map((p) => ({ texts: { name: p.name } }))} />
      </Section>
      <Section title="AqoAvatarProfile">
        {(["sm", "md", "lg", "xl"] as const).map((size) => (
          <AqoAvatarProfile key={size} size={size} avatar={{ images: { main: people[0].photo }, status: "online" }} texts={{ name: people[0].name, supporting: people[0].email }} />
        ))}
      </Section>
    </Page>
  );
}

/* ── Badge ── */
const badgeColors = ["gray", "brand", "error", "warning", "success", "blue", "purple", "pink", "orange"] as const;
export function AqoBadgeShowcase() {
  return (
    <Page title="Badge">
      {(["pill", "rounded", "modern"] as const).map((variant) => (
        <Section key={variant} title={`AqoBadge · variant="${variant}"`}>
          {badgeColors.map((color, i) => <AqoBadge key={color} variant={variant} color={color} dot={variant === "modern"} texts={{ label: aqoSample.cities[i] }} />)}
        </Section>
      ))}
      <Section title="AqoBadge · sizes, dot, icons, image, closable">
        {(["sm", "md", "lg"] as const).map((size) => (
          <span key={size} className="flex flex-wrap items-center gap-2">
            <AqoBadge size={size} color="success" dot texts={{ label: "Lekki Phase 1" }} />
            <AqoBadge size={size} color="brand" icons={{ leading: "map-pin" }} texts={{ label: "Wuse II" }} />
            <AqoBadge size={size} color="blue" icons={{ trailing: "arrow-right" }} texts={{ label: "Kano" }} />
            <AqoBadge size={size} images={{ leading: people[1].photo }} texts={{ label: "Tunde Bakare" }} />
            <AqoBadge size={size} color="purple" closable texts={{ label: "Enugu" }} />
          </span>
        ))}
      </Section>
      <Section title="AqoBadgeGroup">
        <AqoBadgeGroup />
        <AqoBadgeGroup color="success" badgePosition="trailing" texts={{ badge: "Live", label: "Abuja routes are open" }} />
        <AqoBadgeGroup size="lg" color="warning" texts={{ badge: "Heads up", label: "Third Mainland Bridge delays" }} />
      </Section>
    </Page>
  );
}

/* ── Button ── */
const buttonVariants: Array<[AqoButtonVariant, string]> = [
  ["primary", "Pay ₦25,000"], ["secondary", "Save for later"], ["secondary-color", "View receipt"],
  ["tertiary", "Skip"], ["tertiary-color", "Edit address"], ["link", "Forgot password?"], ["link-color", "Learn more"],
];
const socialProviders = Object.keys(aqoSocialProviders) as AqoSocialProvider[];
const stores = Object.keys(aqoStores) as AqoStore[];
export function AqoButtonShowcase() {
  return (
    <Page title="Button">
      {buttonVariants.map(([variant, label]) => (
        <Section key={variant} title={`AqoButton · variant="${variant}"`}>
          <AqoButton variant={variant} texts={{ label }} icons={{ leading: "plus"}} />
          <AqoButton variant={variant} destructive texts={{ label }} />
          <AqoButton variant={variant} disabled texts={{ label }} />
          <AqoButton variant={variant} loading texts={{ label }} />
        </Section>
      ))}
      <Section title="AqoButton · sizes">
        {(["sm", "md", "lg", "xl", "2xl"] as const).map((size) => <AqoButton key={size} size={size} texts={{ label: size }} icons={{ trailing: "arrow-right" }} />)}
      </Section>
      <Section title="AqoButton · iconOnly + AqoButtonClose">
        {(["sm", "md", "lg", "xl", "2xl"] as const).map((size) => <AqoButton key={size} size={size} iconOnly variant="secondary" texts={{ label: "Add" }} icons={{ leading: "plus" }} />)}
        <AqoButtonClose />
        <AqoButtonClose variant="tertiary-color" />
        <AqoButtonClose variant="secondary" destructive />
      </Section>
      <Section title="AqoButton · fullWidth + children (add or replace)">
        <AqoButton fullWidth texts={{ label: "Continue to Lagos" }} extra={{ root: "sm:w-auto" }} />
        <AqoButton variant="secondary">{({ label }) => <>{label}<AqoBadge size="sm" color="brand" texts={{ label: "3" }} /></>}</AqoButton>
        <AqoButton variant="secondary"><span className="font-bold">Fully my own content</span></AqoButton>
      </Section>
      <Section title="AqoButtonSocial · gray / brand">
        {socialProviders.map((provider) => <AqoButtonSocial key={provider} provider={provider} />)}
        {socialProviders.map((provider) => <AqoButtonSocial key={`${provider}-brand`} provider={provider} theme="brand" />)}
      </Section>
      <Section title="AqoButtonSocialGroup">
        <AqoButtonSocialGroup providers={["google", "facebook", "apple"]} />
        <AqoButtonSocialGroup iconOnly theme="gray" providers={socialProviders} />
        <AqoButtonSocialGroup iconOnly theme="brand" providers={socialProviders} />
      </Section>
      <Section title="AqoStoreBadge · black / white">
        {stores.map((store) => <AqoStoreBadge key={store} store={store} href="#" />)}
        {stores.map((store) => <AqoStoreBadge key={`${store}-w`} store={store} theme="white" href="#" />)}
      </Section>
    </Page>
  );
}

/* ── Button group ── */
export function AqoButtonGroupShowcase() {
  const [city, setCity] = useState("lagos");
  const [view, setView] = useState("list");
  const cities = [
    { value: "lagos", texts: { label: "Lagos" } }, { value: "abuja", texts: { label: "Abuja" } },
    { value: "kano", texts: { label: "Kano" } }, { value: "ibadan", texts: { label: "Ibadan" } },
  ];
  return (
    <Page title="Button group">
      <Section title="AqoButtonGroup · text (sm / md / lg)">
        {(["sm", "md", "lg"] as const).map((size) => <AqoButtonGroup key={size} size={size} value={city} options={cities} events={{ onValueChange: setCity }} />)}
      </Section>
      <Section title="AqoButtonGroup · leading icons">
        <AqoButtonGroup value={city} events={{ onValueChange: setCity }} options={cities.map((c) => ({ ...c, icons: { leading: "map-pin" } }))} />
      </Section>
      <Section title="AqoButtonGroup · iconOnly">
        <AqoButtonGroup iconOnly value={view} events={{ onValueChange: setView }} options={[
          { value: "list", texts: { label: "List view" }, icons: { leading: "layout-list" } },
          { value: "grid", texts: { label: "Grid view" }, icons: { leading: "layout-grid" } },
          { value: "map", texts: { label: "Map view" }, icons: { leading: "map" } },
        ]} />
      </Section>
      <Section title="AqoButtonGroup · your own items (open/close tags) + fullWidth">
        <AqoButtonGroup size="sm">
          <AqoButtonGroupItem selected texts={{ label: "Day" }} />
          <AqoButtonGroupItem texts={{ label: "Week" }} />
          <AqoButtonGroupItem texts={{ label: "Month" }} icons={{ trailing: "chevron-down" }} />
        </AqoButtonGroup>
        <AqoButtonGroup fullWidth value={city} options={cities} events={{ onValueChange: setCity }} />
      </Section>
    </Page>
  );
}

/* ── Checkbox ── */
export function AqoCheckboxShowcase() {
  const cities = ["Lagos", "Abuja", "Kano"];
  const [picked, setPicked] = useState<string[]>(["Lagos"]);
  const all = picked.length === cities.length;
  return (
    <Page title="Checkbox">
      {(["sm", "md"] as const).map((size) => (
        <Section key={size} title={`AqoCheckbox · size="${size}"`}>
          <AqoCheckbox size={size} showDefault={{ label: false }} />
          <AqoCheckbox size={size} defaultChecked showDefault={{ label: false }} />
          <AqoCheckbox size={size} indeterminate showDefault={{ label: false }} />
          <AqoCheckbox size={size} disabled showDefault={{ label: false }} />
          <AqoCheckbox size={size} disabled defaultChecked showDefault={{ label: false }} />
          <AqoCheckbox size={size} texts={{ label: "Remember me", supporting: "Save my login details for next time." }} />
          <AqoCheckbox size={size} defaultChecked texts={{ label: "Send receipts to adaeze.okafor@example.com" }} />
        </Section>
      ))}
      <Section title="AqoCheckbox · select all (controlled + indeterminate)">
        <div className="flex flex-col gap-3">
          <AqoCheckbox checked={all} indeterminate={!all && picked.length > 0} texts={{ label: "Deliver to all cities" }} events={{ onChange: (e) => setPicked(e.target.checked ? cities : []) }} />
          {cities.map((city) => (
            <AqoCheckbox key={city} extra={{ root: "ml-6" }} checked={picked.includes(city)} texts={{ label: city }} events={{ onChange: (e) => setPicked((p) => (e.target.checked ? [...p, city] : p.filter((x) => x !== city))) }} />
          ))}
        </div>
      </Section>
    </Page>
  );
}


/* ── Dropdown ── */
const actionEntries: AqoDropdownEntry[] = [
  { texts: { label: "Cut", shortcut: "⌘X" }, icons: { leading: "scissors" } },
  { texts: { label: "Copy", shortcut: "⌘C" }, icons: { leading: "copy" } },
  { texts: { label: "Paste", shortcut: "⌘V" }, icons: { leading: "clipboard" } },
  { type: "divider" },
  { texts: { label: "Edit" }, icons: { leading: "pencil" } },
  { texts: { label: "Duplicate" }, icons: { leading: "copy-plus" } },
  { texts: { label: "Delete" }, icons: { leading: "trash-2" }, destructive: true },
  { type: "divider" },
  {
    texts: { label: "More tools" }, icons: { leading: "wrench" },
    items: [
      { texts: { label: "Save as", shortcut: "⌘S" }, icons: { leading: "download" } },
      { texts: { label: "Developer" }, icons: { leading: "code" } },
    ],
  },
];
const accountEntries: AqoDropdownEntry[] = [
  { type: "header", texts: { label: "PRO account", supporting: people[0].email } },
  { type: "divider" },
  { texts: { label: "View profile", shortcut: "⌘K→P" }, icons: { leading: "user" } },
  { texts: { label: "Settings", shortcut: "⌘S" }, icons: { leading: "settings" } },
  { texts: { label: "Dark mode" }, icons: { leading: "moon" }, indicator: "switch" },
  { type: "divider" },
  { texts: { label: "Changelog" }, icons: { leading: "layers" } },
  { texts: { label: "Support" }, icons: { leading: "life-buoy" }, items: [{ texts: { label: "Contact support" } }, { texts: { label: "Help centre" } }] },
  { type: "footer", texts: { label: "Sign out" }, icons: { leading: "log-out" } },
];
const contextEntries: AqoDropdownEntry[] = [
  { texts: { label: "Back" }, icons: { leading: "arrow-left" } },
  { texts: { label: "Forward" }, icons: { leading: "arrow-right" } },
  { texts: { label: "Reload", shortcut: "⌘R" }, icons: { leading: "refresh-cw" } },
  { type: "divider" },
  { texts: { label: "Show bookmarks" }, indicator: "tick", defaultSelected: true },
  { texts: { label: "Show full URLs" }, indicator: "tick" },
  { type: "divider" },
  { texts: { label: people[0].name }, indicator: "dot", defaultSelected: true },
  { texts: { label: people[1].name }, indicator: "dot" },
  { type: "divider" },
  { texts: { label: "More tools" }, icons: { leading: "box" }, items: [{ texts: { label: "Save as", shortcut: "⌘S" } }, { texts: { label: "Cut", shortcut: "⌘X" } }, { texts: { label: "Developer" } }] },
];
function RoleDropdownDemo() {
  const [role, setRole] = useState("Can edit");
  const entries: AqoDropdownEntry[] = [
    ...["Owner", "Can edit", "Can view"].map((label): AqoDropdownEntry => ({ texts: { label }, indicator: "tick", selected: label === role, events: { onSelectedChange: () => setRole(label) } })),
    { type: "divider" },
    { texts: { label: "Delete" }, destructive: true },
  ];
  return <AqoDropdown trigger="button" texts={{ trigger: role }} items={entries} />;
}
function ManageAccessDemo() {
  const [picked, setPicked] = useState<string[]>([people[0].name, people[1].name]);
  const entries: AqoDropdownEntry[] = [
    ...people.map((p): AqoDropdownEntry => ({
      indicator: "checkbox", selected: picked.includes(p.name), texts: { label: p.name },
      avatar: { images: { main: p.photo }, texts: { name: p.name } },
      events: { onSelectedChange: (on) => setPicked((prev) => (on ? [...prev, p.name] : prev.filter((n) => n !== p.name))) },
    })),
    { type: "footer", texts: { label: "Create team" }, icons: { leading: "plus" } },
  ];
  return <AqoDropdown searchable texts={{ trigger: "Manage access" }} items={entries} />;
}
function SwitchAccountDemo() {
  const [active, setActive] = useState(people[0].name);
  const who = people.find((p) => p.name === active) ?? people[0];
  const entries: AqoDropdownEntry[] = [
    { type: "heading", texts: { label: "Switch account" } },
    ...people.slice(0, 3).map((p): AqoDropdownEntry => ({
      indicator: "radio", selected: p.name === active, texts: { label: p.name, supporting: p.email },
      avatar: { images: { main: p.photo }, texts: { name: p.name } }, events: { onSelectedChange: () => setActive(p.name) },
    })),
    { type: "divider" },
    { texts: { label: "Add account" }, icons: { leading: "plus" } },
    { type: "footer", texts: { label: "Sign out" }, icons: { leading: "log-out" } },
  ];
  return <AqoDropdown trigger="account" avatar={{ images: { main: who.photo } }} texts={{ name: who.name, supporting: who.email }} items={entries} />;
}
export function AqoDropdownShowcase() {
  return (
    <Page title="Dropdown">
      <Section title="AqoDropdown · button, icon, lg size (shortcuts, divider, destructive, submenu)">
        <AqoDropdown texts={{ trigger: "Actions" }} items={actionEntries} />
        <AqoDropdown trigger="icon" placement="bottom-end" items={actionEntries} />
        <AqoDropdown size="lg" texts={{ trigger: "Actions (lg)" }} items={actionEntries} />
      </Section>
      <Section title="AqoDropdown · tick select"><RoleDropdownDemo /></Section>
      <Section title="AqoDropdown · search + checkbox + avatars + footer"><ManageAccessDemo /></Section>
      <Section title="AqoDropdown · avatar trigger, header, switch, submenu, sign out">
        <AqoDropdown trigger="avatar" avatar={{ images: { main: people[0].photo }, status: "online" }} items={accountEntries} />
      </Section>
      <Section title="AqoDropdown · account triggers + radio accounts">
        <AqoDropdown trigger="account" texts={{ name: people[0].name }} avatar={{ images: { main: people[0].photo } }} items={accountEntries} />
        <SwitchAccountDemo />
      </Section>
      <Section title="AqoDropdown · your own items (open/close tags)">
        <AqoDropdown texts={{ trigger: "Account" }}>
          <AqoDropdownHeader texts={{ label: people[2].name, supporting: people[2].email }} />
          <AqoDropdownDivider />
          <AqoDropdownItem texts={{ label: "Sabon Gari branch" }} icons={{ leading: "map-pin" }} />
          <AqoDropdownItem texts={{ label: "Delete" }} icons={{ leading: "trash-2" }} destructive />
        </AqoDropdown>
      </Section>
      <Section title="AqoContextMenu · right-click the box">
        <AqoContextMenu items={contextEntries} extra={{ root: "flex h-40 w-full items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-500 select-none" }}>
          Right-click anywhere in this box
        </AqoContextMenu>
      </Section>
    </Page>
  );
}

/* ── Input ── */
const hint = "This is a hint text to help user.";
export function AqoInputShowcase() {
  const grid = "grid w-full gap-6 sm:grid-cols-2 lg:grid-cols-3";
  return (
    <Page title="Input">
      <Section title="AqoInput · icon, phone, amount, website, card">
        <div className={grid}>
          <AqoInput type="email" required icons={{ leading: "mail" }} texts={{ label: "Email", placeholder: people[0].email, hint, help: "We never share your email" }} />
          <AqoInput type="tel" texts={{ label: "Phone number", placeholder: "801 234 5678", hint }}
            leadingSelect={{ ariaLabel: "Country code", options: [{ value: "NG", label: "NG" }, { value: "GH", label: "GH" }, { value: "KE", label: "KE" }] }} />
          <AqoInput texts={{ label: "Sale amount", placeholder: "250,000.00", leadingText: "₦", hint }} attrs={{ inputMode: "decimal" }}
            trailingSelect={{ ariaLabel: "Currency", options: [{ value: "NGN", label: "NGN" }, { value: "USD", label: "USD" }, { value: "GBP", label: "GBP" }] }} />
          <AqoInput type="url" texts={{ label: "Website", prefix: "https://", placeholder: "www.naijamart.com.ng", hint }} />
          <AqoInput texts={{ label: "Card number", placeholder: "1234 1234 1234 1234", hint }} icons={{ leading: "logos:mastercard" }} attrs={{ inputMode: "numeric", autoComplete: "cc-number" }} />
          <AqoInput type="search" icons={{ leading: "search" }} texts={{ label: "City", placeholder: "Search Lagos, Abuja, Kano…", hint }} />
        </div>
      </Section>
      <Section title="AqoInput · copyable, password, date, date + time">
        <div className={grid}>
          <AqoInput readOnly copyable defaultValue="www.naijamart.com.ng" texts={{ label: "Website", hint }} />
          <AqoInput type="password" defaultValue="oluwaseun2026" icons={{ leading: "lock" }} texts={{ label: "Password", hint: "Must be at least 8 characters." }} />
          <AqoInput type="date" icons={{ leading: "calendar" }} texts={{ label: "Date" }} />
          <AqoInput type="datetime-local" icons={{ leading: "calendar" }} texts={{ label: "Pickup time", hint }} />
        </div>
      </Section>
      <Section title="AqoInput · number steppers (sides / stacked)">
        <div className={grid}>
          <AqoInput type="number" stepper="sides" defaultValue="1080" texts={{ label: "Number" }} attrs={{ min: 0, max: 5000, step: 10 }} />
          <AqoInput type="number" stepper="stacked" defaultValue="3" texts={{ label: "Number" }} attrs={{ min: 0, max: 10 }} />
        </div>
      </Section>
      <Section title="AqoInput · sizes, error, disabled">
        <div className={grid}>
          <AqoInput size="sm" icons={{ leading: "mail" }} texts={{ label: "Email (sm)", placeholder: people[1].email }} />
          <AqoInput invalid icons={{ leading: "mail" }} defaultValue={people[1].email} texts={{ label: "Email", error: "This is an error message." }} />
          <AqoInput disabled icons={{ leading: "mail" }} texts={{ label: "Email", placeholder: people[2].email, hint }} />
        </div>
      </Section>
      <Section title="AqoInputTags">
        <div className={grid}>
          <AqoInputTags defaultTags={["Lagos", "Abuja"]} texts={{ label: "Tags", hint }} />
          <AqoInputTags invalid defaultTags={["Kano"]} texts={{ label: "Tags", error: "This is an error message." }} />
          <AqoInputTags disabled texts={{ label: "Tags" }} />
        </div>
      </Section>
      <Section title="AqoInputTextarea">
        <div className={grid}>
          <AqoInputTextarea texts={{ label: "Description", placeholder: "Tell us about your shop in Lekki Phase 1", hint, help: "Shown on your public page" }} />
          <AqoInputTextarea invalid defaultValue="A little about the company and the team." texts={{ label: "Description", error: "This is an error message." }} />
          <AqoInputTextarea disabled texts={{ label: "Description", placeholder: "Enter a description" }} />
        </div>
      </Section>
      <Section title="AqoInputCode · md / lg / xl, grouped, error, disabled">
        <div className="grid w-full gap-6 lg:grid-cols-2">
          <AqoInputCode size="md" texts={{ label: "Secure code", hint }} />
          <AqoInputCode size="lg" length={4} texts={{ label: "Secure code", hint }} />
          <AqoInputCode size="md" groups={[3, 3]} texts={{ label: "Secure code", hint }} />
          <AqoInputCode size="xl" length={4} defaultValue="4680" texts={{ label: "Secure code", error: "Wrong code. Please try again." }} />
          <AqoInputCode size="md" disabled texts={{ label: "Secure code" }} />
        </div>
      </Section>
      <Section title="AqoInputFile">
        <div className={grid}>
          <AqoInputFile accept=".svg,.png,.jpg,.gif" texts={{ label: "Upload file", hint: "SVG, PNG, JPG or GIF (max. 800×400px)" }} />
          <AqoInputFile invalid texts={{ label: "Upload file", error: "Upload failed. Please try again." }} />
          <AqoInputFile disabled texts={{ label: "Upload file" }} />
        </div>
      </Section>
    </Page>
  );
}



/* ── Progress ── */
function ProgressLiveDemo() {
  const [value, setValue] = useState(40);
  return (
    <div className="flex w-full flex-col gap-4">
      <AqoProgress value={value} labelPosition="floating" texts={{ label: "Uploading receipts" }} />
      <div className="flex gap-2">
        <AqoButton size="sm" variant="secondary" texts={{ label: "-10%" }} events={{ onClick: () => setValue((v) => Math.max(0, v - 10)) }} />
        <AqoButton size="sm" texts={{ label: "+10%" }} events={{ onClick: () => setValue((v) => Math.min(100, v + 10)) }} />
      </div>
    </div>
  );
}
export function AqoProgressShowcase() {
  const steps = [0, 10, 40, 70, 100];
  const circleSizes = ["xxs", "xs", "sm", "md", "lg"] as const;
  return (
    <Page title="Progress">
      {(["none", "right", "bottom", "floating"] as const).map((labelPosition) => (
        <Section key={labelPosition} title={`AqoProgress · labelPosition="${labelPosition}"`}>
          <div className="grid w-full gap-x-8 gap-y-5 sm:grid-cols-2">
            {steps.map((value) => <AqoProgress key={value} value={value} labelPosition={labelPosition} />)}
          </div>
        </Section>
      ))}
      <Section title="AqoProgress · sizes + heading + custom value text">
        <div className="grid w-full gap-6 sm:grid-cols-3">
          {(["sm", "md", "lg"] as const).map((size) => (
            <AqoProgress key={size} size={size} value={65} labelPosition="right" texts={{ label: `Storage (${size})`, value: "13 of 20 GB" }} styles={{ fill: "bg-green-500" }} />
          ))}
        </div>
      </Section>
      <Section title="AqoProgress · live (you control the value)"><ProgressLiveDemo /></Section>
      <Section title="AqoProgressCircle · circle (xxs → lg)">
        {circleSizes.map((size) => <AqoProgressCircle key={size} size={size} value={40} texts={{ label: size === "xxs" ? "Orders" : "Orders delivered" }} />)}
      </Section>
      <Section title="AqoProgressCircle · half (xxs → lg) + custom colour">
        {circleSizes.map((size) => <AqoProgressCircle key={size} size={size} shape="half" value={40} texts={{ label: size === "xxs" ? "Orders" : "Orders delivered" }} />)}
        <AqoProgressCircle size="sm" value={85} texts={{ label: "Payment success" }} styles={{ fill: "text-green-500" }} />
      </Section>
    </Page>
  );
}



/* ── Radio ── */
const planText = "Includes up to 10 users, 20 GB individual data and access to all features.";
const plans = [
  { value: "basic", texts: { label: "Basic plan", price: "₦5,000/month", supporting: planText } },
  { value: "business", texts: { label: "Business plan", price: "₦15,000/month", supporting: planText } },
  { value: "enterprise", texts: { label: "Enterprise plan", price: "₦40,000/month", supporting: planText } },
  { value: "ultimate", disabled: true, texts: { label: "Ultimate plan", price: "₦60,000/month", supporting: planText } },
];
const roles = ["Product Manager, Payments", "Frontend Developer, Lekki hub", "Backend Developer, Kano hub", "Sales Manager, Enterprise", "Product Designer, Dashboard", "Operations Lead, Port Harcourt"];
export function AqoRadioShowcase() {
  const [plan, setPlan] = useState("basic");
  const [pay, setPay] = useState("card");
  const wide = "w-full";
  return (
    <Page title="Radio">
      <Section title="AqoRadio · sm / md · unchecked, checked + supporting, disabled">
        {(["sm", "md"] as const).map((size) => (
          <span key={size} className="flex flex-wrap items-start gap-6">
            <AqoRadio size={size} texts={{ label: "Pay on delivery" }} />
            <AqoRadio size={size} defaultChecked texts={{ label: "Pay on delivery", supporting: "Pay the rider when your order arrives in Lekki." }} />
            <AqoRadio size={size} disabled texts={{ label: "Pay on delivery" }} />
            <AqoRadio size={size} disabled defaultChecked texts={{ label: "Pay on delivery" }} />
          </span>
        ))}
      </Section>
      <Section title={`AqoRadioGroup · variant="plain" (controlled)`}>
        <AqoRadioGroup variant="plain" value={pay} events={{ onValueChange: setPay }} options={[
          { value: "card", texts: { label: "Pay with card", supporting: "Visa, Mastercard or Verve" } },
          { value: "transfer", texts: { label: "Bank transfer", supporting: "Pay from any Nigerian bank" } },
          { value: "pod", texts: { label: "Pay on delivery" } },
        ]} />
      </Section>
      <Section title="AqoRadioGroup · cards, indicator at start (controlled)">
        <div className={wide}><AqoRadioGroup columns={2} value={plan} events={{ onValueChange: setPlan }} options={plans} /></div>
      </Section>
      <Section title="AqoRadioGroup · size md, indicator at end">
        <div className={wide}><AqoRadioGroup columns={2} size="md" indicatorPosition="end" defaultValue="business" options={plans} /></div>
      </Section>
      <Section title={`AqoRadioGroup · kind="checkbox"`}>
        <div className={wide}><AqoRadioGroup kind="checkbox" columns={2} defaultValues={["basic"]} options={plans} /></div>
      </Section>
      <Section title="AqoRadioGroup · payment methods (icons, actions)">
        <div className={wide}>
          <AqoRadioGroup columns={2} indicatorPosition="end" defaultValue="visa" options={[
            { value: "visa", icons: { leading: "logos:visa" }, styles: { icon: "size-6" }, texts: { label: "Visa ending in 4521", supporting: "Expiry 06/2028", actions: ["Set as default", "Edit"] } },
            { value: "mastercard", icons: { leading: "logos:mastercard" }, styles: { icon: "size-6" }, texts: { label: "Mastercard ending in 8830", supporting: "Expiry 08/2029", actions: ["Set as default", "Edit"] } },
            { value: "transfer", icons: { leading: "landmark" }, texts: { label: "Bank transfer", supporting: "Pay from any Nigerian bank" } },
            { value: "ussd", icons: { leading: "smartphone" }, texts: { label: "USSD", supporting: "Dial the code from your phone" } },
          ]} />
        </div>
      </Section>
      <Section title="AqoRadioGroup · people (avatar cards, checkbox)">
        <div className={wide}>
          <AqoRadioGroup kind="checkbox" columns={2} indicatorPosition="end" defaultValues={["0"]} options={people.map((p, i) => ({
            value: String(i), avatar: { images: { main: p.photo }, texts: { name: p.name } },
            texts: { label: `${p.name} @${p.name.split(" ")[0].toLowerCase()}`, supporting: roles[i] },
          }))} />
        </div>
      </Section>
      <Section title={`AqoRadioGroup · pricing="large" + badge`}>
        <div className={wide}>
          <AqoRadioGroup columns={3} defaultValue="business" options={[
            { value: "basic", icons: { leading: "zap" }, pricing: "large", texts: { label: "Basic plan", price: "₦5,000", priceUnit: "per month", supporting: planText } },
            { value: "business", icons: { leading: "briefcase" }, pricing: "large", texts: { label: "Business plan", price: "₦15,000", priceUnit: "per month", badge: "Limited time only", supporting: planText } },
            { value: "enterprise", icons: { leading: "building-2" }, pricing: "large", texts: { label: "Enterprise plan", price: "₦40,000", priceUnit: "per month", supporting: planText } },
          ]} />
        </div>
      </Section>
      <Section title="AqoRadioCard · your own content (open/close tags)">
        <div className={wide}>
          <AqoRadioGroup columns={2} defaultValue="pickup">
            <AqoRadioCard value="pickup" texts={{ label: "Pickup at Ikeja", supporting: "Ready in 30 minutes" }}>
              {({ indicator, label, supporting }) => (
                <>{indicator}<span className="flex flex-col">{label}{supporting}<span className="text-xs font-semibold text-aqo-700">Free</span></span></>
              )}
            </AqoRadioCard>
            <AqoRadioCard value="home"><span className="font-semibold text-slate-900">Fully my own content</span></AqoRadioCard>
          </AqoRadioGroup>
        </div>
      </Section>
    </Page>
  );
}



/* ── Select ── */
const members: AqoSelectOption[] = people.map((p, i) => ({
  value: String(i),
  texts: { label: p.name, supporting: `@${p.name.split(" ")[0].toLowerCase()}` },
  avatar: { images: { main: p.photo }, texts: { name: p.name } },
}));
const plainMembers: AqoSelectOption[] = members.map(({ avatar: _avatar, ...option }) => option);
const selectVariants: Array<{ key: string; options: AqoSelectOption[]; props: Partial<AqoSelectParams> }> = [
  { key: "plain", options: plainMembers, props: {} },
  { key: "icon", options: plainMembers.map((o) => ({ ...o, icons: { leading: "user" } })), props: { icons: { leading: "user" } } },
  { key: "avatar", options: members, props: {} },
  { key: "dot", options: plainMembers.map((o) => ({ ...o, dot: true })), props: { dot: true } },
];
const hubs: Array<[string, number]> = [["Lagos", 12], ["Abuja", 10], ["Port Harcourt", 6], ["Ibadan", 8], ["Kano", 12], ["Enugu", 4], ["Benin City", 2], ["Jos", 2]];
const hubOptions: AqoSelectOption[] = hubs.map(([name, users]) => ({ value: name, texts: { label: name, supporting: `${users} users` } }));
const hubUsers: Record<string, number> = Object.fromEntries(hubs);
const hubTexts = { label: "Delivery hubs", placeholder: "Select hubs", hint, help: "Hubs that can deliver your orders", emptyTitle: "No hubs found" };

export function AqoSelectShowcase() {
  const grid = "grid w-full gap-6 sm:grid-cols-2 lg:grid-cols-4";
  const base = { required: true, texts: { label: "Team member", placeholder: "Select team member", hint, help: "Who handles this order?" } };
  return (
    <Page title="Select">
      <Section title="AqoSelect · placeholder (plain, icon, avatar, dot)">
        <div className={grid}>{selectVariants.map((v) => <AqoSelect key={v.key} {...base} {...v.props} options={v.options} />)}</div>
      </Section>
      <Section title="AqoSelect · selected value">
        <div className={grid}>{selectVariants.map((v) => <AqoSelect key={v.key} {...base} {...v.props} options={v.options} defaultValue="0" />)}</div>
      </Section>
      <Section title="AqoSelect · open menu (tick on the selected row)">
        <div className={grid}>
          {selectVariants.map((v) => (
            <div key={v.key} className="min-h-80"><AqoSelect {...base} {...v.props} options={v.options} defaultValue="1" defaultOpen /></div>
          ))}
        </div>
      </Section>
      <Section title="AqoSelect · size sm, error, disabled">
        <div className="grid w-full gap-6 sm:grid-cols-3">
          <AqoSelect size="sm" options={plainMembers} defaultValue="2" texts={{ label: "Team member (sm)" }} />
          <AqoSelect invalid options={plainMembers} texts={{ label: "Team member", placeholder: "Select team member", error: "Please choose a team member." }} />
          <AqoSelect disabled options={plainMembers} texts={{ label: "Team member", placeholder: "Select team member", hint }} />
        </div>
      </Section>
      <Section title={`AqoSelect · search="field" (autocomplete, chips)`}>
        <div className="grid w-full gap-6 sm:grid-cols-2">
          <AqoSelect search="field" options={members} defaultValue="0" texts={{ label: "Search", shortcut: "⌘K", hint }} />
          <div className="min-h-80">
            <AqoSelect search="field" multiple footerActions={false} options={members} defaultValues={["0", "1"]} defaultOpen texts={{ label: "Search", shortcut: "⌘K" }} />
          </div>
        </div>
      </Section>
      <Section title={`AqoSelect · multiple + search="panel" (checkboxes, footer, empty state)`}>
        <div className="grid w-full gap-6 sm:grid-cols-2">
          <AqoSelect
            multiple search="panel" options={hubOptions} defaultValues={["Abuja", "Port Harcourt"]} texts={hubTexts}
            renderValue={(selected) => <>{selected.length} selected <span className="text-slate-500">{selected.reduce((sum, o) => sum + (hubUsers[o.value] ?? 0), 0)} users</span></>}
          />
          <div className="min-h-96">
            <AqoSelect multiple search="panel" options={hubOptions} defaultValues={["Abuja", "Port Harcourt"]} defaultOpen texts={hubTexts} />
          </div>
        </div>
      </Section>
      <Section title="AqoSelect · your own rows (open/close tags)">
        <div className="min-h-72 w-full max-w-sm">
          <AqoSelect options={plainMembers.slice(0, 3)} defaultOpen texts={{ label: "Pickup person" }}>
            {({ items }) => (<>{items}<AqoSelectItem value="other" icons={{ leading: "plus" }} texts={{ label: "Someone else" }} /></>)}
          </AqoSelect>
        </div>
      </Section>
    </Page>
  );
}




/** Everything in the base section, on one page. */
export function AqoShowcase() {
  return (
    <>
      <AqoAvatarShowcase /><AqoBadgeShowcase /><AqoButtonShowcase /><AqoButtonGroupShowcase /><AqoCheckboxShowcase />
      <AqoDropdownShowcase /><AqoInputShowcase /><AqoProgressShowcase /><AqoRadioShowcase /><AqoSelectShowcase />
      <AqoToggleShowcase/> <AqoTooltipShowcase/>
      <AqoSliderShowcase /> <AqoTagShowcase/>
      <AqoTextEditorShowcase/>
      {/* <AqoShowcaseAll/> */}
    </>
  );
}