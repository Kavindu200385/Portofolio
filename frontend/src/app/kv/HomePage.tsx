import { About } from "./About";
import { Contact } from "./Contact";
import { Education } from "./Education";
import { Experience } from "./Experience";
import { Hero } from "./Hero";
import { KvShell } from "./KvShell";
import { Skills } from "./Skills";
import { Work } from "./Work";

export function HomePage() {
  return (
    <KvShell>
      {(state) => (
        <>
          <Hero {...state} />
          <About data={state.data} pending={state.pending} />
          <Work data={state.data} pending={state.pending} />
          <Experience data={state.data} pending={state.pending} />
          <Education data={state.data} pending={state.pending} />
          <Skills data={state.data} pending={state.pending} />
          <Contact data={state.data} pending={state.pending} />
        </>
      )}
    </KvShell>
  );
}
