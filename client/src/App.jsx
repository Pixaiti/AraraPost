import Header from './components/Header';
import HomeBanner from './components/HomeBanner';
import HomeContent from './components/HomeContent';
import Footer from './components/Footer'
import './App.css'
function App() {
  return (
    <>
    <Header />
    <main>
      <HomeBanner />
      <HomeContent />
      <Footer />
    </main>
    </>
  );
}

export default App;