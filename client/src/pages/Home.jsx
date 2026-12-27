import Hero from '../components/Hero';
import IntroLoader from '../components/IntroLoader';

const Home = () => {
  return (
    <div className="bg-[#fafafa] text-[#171717] font-geist">
      <IntroLoader />
      <Hero />
    </div>
  );
};

export default Home;
