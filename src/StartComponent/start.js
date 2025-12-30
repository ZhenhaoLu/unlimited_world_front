import startStyles from './start.module.css'

function Start({mode, setMode}){
    return (
        <div className={startStyles.startPage}>
            <h1>{navigator.language.includes('zh') ? '无限世界' : 'Unlimited World'}</h1>
            <div className={startStyles.startOptions}>
                <div onClick={() => setMode(1)} className={startStyles.startOption}>
                    {navigator.language.includes('zh') ? '开始游戏' : 'Start'}
                </div>
            </div>
        </div>
    );
}

export default Start;