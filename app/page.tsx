import { Cursor } from "@/components/animations/Cursor";
import { Loader } from "@/components/animations/Loader";
import { SmoothScroll } from "@/components/animations/SmoothScroll";
import { Nav } from "@/components/navigation/Nav";
import { StageExperience } from "@/components/stage-experience/StageExperience";
import { Services } from "@/components/services/Services";
import { About } from "@/components/about/About";
import { Process } from "@/components/process/Process";
import { Portfolio } from "@/components/portfolio/Portfolio";
import { Testimonials } from "@/components/testimonials/Testimonials";
import { Contact } from "@/components/contact/Contact";
import { Footer } from "@/components/footer/Footer";

export default function Page() {
  return (
    <>
      <Loader /><SmoothScroll /><Cursor /><Nav />
      <main><StageExperience /><Services /><About /><Process /><Portfolio /><Testimonials /><Contact /></main>
      <Footer />
    </>
  );
}
