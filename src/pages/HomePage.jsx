import { useNavigate } from 'react-router-dom'
import '../App.css'
import heroImg from '../assets/hero.png'
import logoImg from '../assets/logo.png'

function HomePage() {
  const navigate = useNavigate()

  return (
    
    <div
      className="home-container"
      style={{ backgroundImage: `url(${heroImg})` }}
    >
      
      
       <div className="planet"></div>
      <div className="shooting-star"></div>

      <div className="home-content">
        <img src={logoImg} alt="TV Tracker logo" className="logo" />

        <h1>TV Tracker</h1>
        <h2>Your Personal Movie &amp; Series Collection</h2>

        <p>
          Never forget a great movie or series again. This application helps you
          organize your viewing experience by creating a watchlist, tracking
          watched content, and rating your favorite movies and series.
        </p>

        {/* <button className="start-btn" onClick={() => navigate('/watchlist')}>
          START
        </button> */}

         <div className="home-buttons">
          <button className="start-btn" onClick={() => navigate('/login')}>
            LOGIN
          </button>

          <button className="register-btn" onClick={() => navigate('/register')}>
            REGISTER
          </button>
        </div>

      </div>
    </div>
    
  )
}

export default HomePage