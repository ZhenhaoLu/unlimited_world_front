import { useEffect, useState } from 'react';
import './App.css';
import Start from './StartComponent/start';
import GeneralComponent from './generalComponent/general';

function App() {
  const [mode, setMode] = useState(0);

  // ./assets/Itemized Bill-2.jpg
  useEffect(() => {
    
  }, []);

  return (
    <div className='App'>
      {/* <div className='backgroundImg'></div> */}
      {/* <div className="backgroundImg" style={{backgroundImage: backgroundImg ? `url(${backgroundImg})` : 'none'}}/> */}
      {/* <div className="backgroundImg" style={{backgroundImage: backgroundImg ? `url(${backgroundImg})` : 'none'}}/> */}
      {/* <div 
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundImage: 'url(/bg.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          zIndex: 0,
        }}></div> */}
      {mode === 0 && <Start mode={mode} setMode={setMode}/>}
      {mode === 1 && <GeneralComponent/>}
      {/* {mode === 1 && <DialogueBox mode={mode} changeMode={(modeValue) => setMode(modeValue)}/>} */}
    </div>
  );
}

export default App;
