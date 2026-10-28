"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { initialRecipe, stylesByBase, type Base, type Blend, type CoffeeStyle, type Flavor, type Recipe, type Roast, type Temperature } from "@/lib/recipe";

const CoffeeCanvas = dynamic(() => import("@/components/CoffeeCanvas"), { ssr: false, loading: () => <div className="canvas-loading" /> });

const steps = [
  { label: "THE BLEND", kicker: "01 / THE BEGINNING", title: <>First, find <em>your balance.</em></>, description: "Two beans. Endless possibilities. Choose the Arabica and Robusta blend that feels like yours." },
  { label: "THE ROAST", kicker: "02 / THE TRANSFORMATION", title: <>Turn up <em>the heat.</em></>, description: "A little heat changes everything. Pick the roast that brings your beans to life." },
  { label: "THE BASE", kicker: "03 / THE FEELING", title: <>Make it <em>your way.</em></>, description: "Keep it beautifully black, soften it with milk, or make it rich with cream." },
  { label: "THE FLAVOR", kicker: "04 / THE PERSONALITY", title: <>A note of <em>something more.</em></>, description: "Mix as many flavors as you like. Tap a flavor again to remove it, or choose Original to keep just the bean." },
  { label: "THE STYLE", kicker: "05 / THE RITUAL", title: <>Give it <em>a name.</em></>, description: "Every coffee has its own character. Choose the way yours comes together." },
  { label: "THE TEMPERATURE", kicker: "06 / THE MOMENT", title: <>Warm it up. <em>Cool it down.</em></>, description: "One last decision. Do you want a comforting warm cup or a refreshing iced one?" },
  { label: "YOUR CUP", kicker: "07 / MADE BY YOU", title: <>This one is <em>all yours.</em></>, description: "From the first bean to the final pour. A coffee made entirely by your choices." },
];

type Option = { value: string; label: string; detail: string; mark: string };

const blendOptions: Option[] = [
  { value: "100/0", label: "100 / 0", detail: "ALL ARABICA · SMOOTH", mark: "100" },
  { value: "70/30", label: "70 / 30", detail: "BALANCED · BRIGHT", mark: "70" },
  { value: "50/50", label: "50 / 50", detail: "BOLD · BALANCED", mark: "50" },
  { value: "30/70", label: "30 / 70", detail: "RICH · INTENSE", mark: "30" },
];
const roastOptions: Option[] = [
  { value: "light", label: "Light", detail: "BRIGHT & FRUITY", mark: "◌" },
  { value: "medium", label: "Medium", detail: "SWEET & BALANCED", mark: "◐" },
  { value: "dark", label: "Dark", detail: "DEEP & SMOKY", mark: "●" },
];
const baseOptions: Option[] = [
  { value: "black", label: "Black", detail: "PURE COFFEE", mark: "●" },
  { value: "milk", label: "Milk", detail: "SILKY & SMOOTH", mark: "◒" },
  { value: "cream", label: "Cream", detail: "RICH & VELVETY", mark: "◕" },
];
const flavorOptions: Option[] = [
  { value: "original", label: "Original", detail: "JUST THE BEAN", mark: "✳" },
  { value: "vanilla", label: "Vanilla", detail: "SOFT & SWEET", mark: "✿" },
  { value: "caramel", label: "Caramel", detail: "GOLDEN & BUTTERY", mark: "◈" },
  { value: "chocolate", label: "Chocolate", detail: "DEEP & INDULGENT", mark: "◆" },
  { value: "hazelnut", label: "Hazelnut", detail: "WARM & NUTTY", mark: "◉" },
  { value: "cinnamon", label: "Cinnamon", detail: "SPICED & COZY", mark: "✺" },
];
const temperatureOptions: Option[] = [
  { value: "hot", label: "Hot", detail: "A WARM MOMENT", mark: "☼" },
  { value: "iced", label: "Iced", detail: "A COOL ESCAPE", mark: "❄" },
];

function ChoiceGrid({ options, selected, onSelect, variant }: { options: Option[]; selected: string | readonly string[]; onSelect: (value: string) => void; variant: string }) {
  const isSelected = (value: string) => Array.isArray(selected) ? selected.includes(value) : selected === value;
  return <div className={`choice-grid choice-${variant}`} role="group" aria-label={`Choose ${variant}`}>
    {options.map((option) => <button key={option.value} type="button" className={`choice-card ${isSelected(option.value) ? "chosen" : ""}`} aria-pressed={isSelected(option.value)} onClick={() => onSelect(option.value)}>
      <span className="choice-art" aria-hidden="true"><span className="choice-art-orbit" /><span className="choice-mark">{option.mark}</span></span>
      <span className="choice-copy"><strong>{option.label}</strong><small>{option.detail}</small></span>
      <span className="choice-indicator" aria-hidden="true">{isSelected(option.value) ? "✓" : "+"}</span>
    </button>)}
  </div>;
}

export default function Home() {
  const [recipe, setRecipe] = useState<Recipe>(initialRecipe);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      const sections = [...document.querySelectorAll<HTMLElement>(".chapter")];
      const preview = document.querySelector<HTMLElement>(".visual-stage");
      const stacked = window.matchMedia("(max-width: 900px)").matches;
      const contentTop = stacked ? document.querySelector<HTMLElement>(".site-header")?.getBoundingClientRect().bottom ?? 0 : 0;
      const contentBottom = stacked && preview ? preview.getBoundingClientRect().top : window.innerHeight;
      const position = window.scrollY + contentTop + (contentBottom - contentTop) * 0.5;
      const centers = sections.map((section) => section.getBoundingClientRect().top + window.scrollY + section.offsetHeight * 0.5);
      let value = 0;
      for (let index = 0; index < centers.length - 1; index++) {
        if (position >= centers[index]) value = index + Math.max(0, Math.min(1, (position - centers[index]) / (centers[index + 1] - centers[index])));
      }
      value = Math.min(steps.length - 1, value);
      setProgress(value);
      setActive(Math.round(value));
      frame = 0;
    };
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); if (frame) window.cancelAnimationFrame(frame); };
  }, []);

  const goTo = (index: number) => document.getElementById(`chapter-${index}`)?.scrollIntoView({ behavior: "smooth" });
  const chooseBase = (base: Base) => setRecipe((previous) => ({ ...previous, base, style: (stylesByBase[base] as readonly string[]).includes(previous.style) ? previous.style : stylesByBase[base][0] }));
  const styleOptions: Option[] = stylesByBase[recipe.base].map((style, index) => ({ value: style, label: style, detail: index === 0 ? "THE CLASSIC CHOICE" : recipe.base === "black" ? "PURE & EXPRESSIVE" : "CRAFTED YOUR WAY", mark: style === "Espresso" ? "◉" : style === "Cappuccino" ? "◒" : "◌" }));

  return <main className={`story story-${recipe.roast}`}>
    <header className="site-header">
      <button className="brand" onClick={() => goTo(0)} aria-label="Coffioli — go to the first step"><span className="brand-mark">c<span className="brand-dot">.</span></span><span className="brand-name">coffioli</span></button>
      <span className="header-center">A COFFEE MADE BY YOU, ONE SCROLL AT A TIME</span>
      <button className="header-link" onClick={() => goTo(6)}>YOUR CUP <span aria-hidden="true">↗</span></button>
    </header>

    <div className="visual-stage" aria-hidden="true">
      <div className="visual-glow" />
      <div className="visual-orbit visual-orbit-one" /><div className="visual-orbit visual-orbit-two" />
      <CoffeeCanvas progress={progress} recipe={recipe} />
      <div className="visual-caption"><span className="caption-line" /> FIG. 0{active + 1} <span className="caption-separator">—</span> {steps[active].label}</div>
    </div>

    <nav className="progress-nav" aria-label="Coffee-making steps">
      <span className="progress-heading">YOUR JOURNEY</span>
      <div className="progress-track">
        <div className="progress-fill" style={{ "--progress": `${(progress / 6) * 100}%` } as React.CSSProperties} />
        {steps.map((step, index) => <button key={step.label} className={`progress-stop ${active === index ? "active" : ""}`} onClick={() => goTo(index)} aria-label={`Go to ${step.label.toLowerCase()}`} aria-current={active === index ? "step" : undefined}><span className="stop-dot" /><span className="stop-label">{step.label}</span></button>)}
      </div>
      <span className="progress-count">0{active + 1} <span>/ 07</span></span>
    </nav>

    <div className="chapters">
      {steps.map((step, index) => <section className={`chapter chapter-${index}`} id={`chapter-${index}`} key={step.label} aria-label={`${step.kicker}: ${step.label}`}>
        <div className="chapter-content">
          <div className="eyebrow"><span className="eyebrow-dash" /> {step.kicker}</div>
          <h1>{step.title}</h1>
          <p className="chapter-description">{step.description}</p>
          {index === 0 && <div className="blend-legend"><span>ARABICA</span><span className="legend-line" /><span>ROBUSTA</span></div>}
          {index === 0 && <ChoiceGrid variant="blend" options={blendOptions} selected={recipe.blend} onSelect={(value) => setRecipe((previous) => ({ ...previous, blend: value as Blend }))} />}
          {index === 1 && <ChoiceGrid variant="roast" options={roastOptions} selected={recipe.roast} onSelect={(value) => setRecipe((previous) => ({ ...previous, roast: value as Roast }))} />}
          {index === 2 && <ChoiceGrid variant="base" options={baseOptions} selected={recipe.base} onSelect={(value) => chooseBase(value as Base)} />}
          {index === 3 && <ChoiceGrid variant="flavor" options={flavorOptions} selected={recipe.flavors.length ? recipe.flavors : ["original"]} onSelect={(value) => setRecipe((previous) => ({ ...previous, flavors: value === "original" ? [] : previous.flavors.includes(value as Flavor) ? previous.flavors.filter((flavor) => flavor !== value) : [...previous.flavors, value as Flavor] }))} />}
          {index === 4 && <ChoiceGrid variant="style" options={styleOptions} selected={recipe.style} onSelect={(value) => setRecipe((previous) => ({ ...previous, style: value as CoffeeStyle }))} />}
          {index === 5 && <ChoiceGrid variant="temperature" options={temperatureOptions} selected={recipe.temperature} onSelect={(value) => setRecipe((previous) => ({ ...previous, temperature: value as Temperature }))} />}
          {index === 6 && <div className="recipe-card">
            <span className="recipe-card-kicker">YOUR PERSONAL RECIPE <span>✳</span> NO. 001</span>
            <strong>{recipe.temperature === "iced" ? "Iced " : ""}{recipe.flavors.length ? `${recipe.flavors.map((flavor) => flavor[0].toUpperCase() + flavor.slice(1)).join(" + ")} ` : ""}{recipe.style}</strong>
            <div className="recipe-details"><span><small>BEANS</small>{recipe.blend} blend</span><span><small>ROAST</small>{recipe.roast}</span><span><small>FINISH</small>{recipe.base}</span><span><small>SERVED</small>{recipe.temperature}</span></div>
          </div>}
          <div className="chapter-bottom"><span className="chapter-note">{index === 6 ? "YOUR RECIPE IS READY" : `STEP 0${index + 1}  /  06`}</span><button className="next-button" onClick={() => goTo(index === 6 ? 0 : index + 1)}><span className="button-arrow">{index === 6 ? "↺" : "↓"}</span><span>{index === 6 ? "MAKE ANOTHER CUP" : index === 0 ? "SCROLL TO CRAFT" : "NEXT STEP"}</span></button></div>
        </div>
      </section>)}
    </div>
    <footer className="site-footer"><span>MADE WITH CURIOSITY & COFFEE</span><span>© COFFIOLI</span></footer>
  </main>;
}
