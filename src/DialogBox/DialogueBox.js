import styles from "./DialogueBox.module.css";
import { useEffect, useRef, useState } from "react";

function OptionBox({options, selectedIndex, onSelect}){

    return (
        <div className={styles.optionsBar}>
            {options.map((item, index) => (
                <div key={index} onClick={() => onSelect(index)} className={styles.option}>{item}</div>
            ))}
        </div>
    )
}

function ContentInputForm({lowerBound, upperBound, submitFunc, inputValue, setInputValue, typeCheck}){
    const typeCheckFunc = () => {
        if(typeCheck == 'integer' && /^-?\d+$/.test(inputValue)){
            return true;
        }else if(typeCheck == 'positive_integer' && /^\d+$/.test(inputValue) && inputValue != '0'){
            return true;
        }else if(typeCheck == 'non_negative_integer' && /^\d+$/.test(inputValue)){
            return true;
        }else if(typeCheck == 'number' && Number.isFinite(inputValue)){
            return true;
        }else if(typeCheck == 'str' && inputValue){
            return true;
        }else{
            return false;
        }
    }

    return (
        <div className={styles.inputArea}>
            <input type="text" value={inputValue} onChange={(e) => setInputValue(e.target.value)}/>
            <button onClick={submitFunc} disabled={!typeCheckFunc()}>
                {navigator.language.includes('zh') ? "提交" : "Submit"}
            </button>
        </div>
    )
}

function DialogueBox({mode, changeMode}){
    const [interact, setInteract] = useState(false);

    const [dialogueText, setDialogueText] = useState([]);
    const [dialogueTextIndex, setDialogueTextIndex] = useState(0);
    const [speakerNames, setSpeakerNames] = useState([]);
    const [visible, setVisible] = useState(true);
    const [userInputMode, setUserInputMode] = useState(0);

    const [selectedIndex, setSelectedIndex] = useState(0);
    const [options, setOptions] = useState([]);

    const [lowerBound, setLowerBound] = useState();
    const [upperBound, setUpperBound] = useState();
    const [inputValue, setInputValue] = useState('');
    const [typeCheck, setTypeCheck] = useState('str');
    const developInitialization = useRef(true);

    const speakerRef = useRef(null);
    const optionRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        console.log("Dialogue Ready");
        setUserInputMode(0);
        // setInteract(true);

        const setNewTexts = (e) => {
            setDialogueTextIndex(0);
            setDialogueText(e.detail);
            setInteract(true);
            // console.log(dialogueText)
        }
        window.addEventListener('backend:updateDialogueText', setNewTexts)
        // window.setNewTexts = setNewTexts;

        const setOptionMode = (e) => {
            setOptions(e.detail);
            setUserInputMode(1);
        }
        window.addEventListener('backend:showOptions', setOptionMode)
        // window.setOptionMode = setOptionMode;
        if(developInitialization.current){
            developInitialization.current = false;
            window.pywebview.api.front_end_loaded()
        }

        return () => {
            // delete window.setNewTexts;
            window.removeEventListener('backend:updateDialogueText', setNewTexts)
            // delete window.setOptionMode;
            window.removeEventListener('backend:showOptions', setOptionMode)
        }
    }, []);

    const handleRightClick = (e) => {
        e.preventDefault();
        console.log("Right Click Success")
        e.stopPropagation();
        if(mode === 1 && interact){
            setVisible(!visible);
        }
    };

    const handleLeftClick = (e) => {
        console.log("Left Clicked")
        if(speakerRef.current?.contains(e.target) || inputRef.current?.contains(e.target) || optionRef.current?.contains(e.target)){
            return;
        }
        if(visible && interact && userInputMode === 0){
            if (dialogueTextIndex < dialogueText.length - 1){
                setDialogueTextIndex(dialogueTextIndex + 1);
            }else{
                setInteract(false);
                window.pywebview.api.front_end_interaction_complete();
            }
            
        }
    };

    const clickSelect = (index) => {
        console.log("Select: " + options[index])
        setUserInputMode(0);
        setOptions([]);
        window.pywebview.api.front_end_interaction_complete(options[index])
    }

    const handleSubmitInput = () => {
        console.log("User Input = " + inputValue);
        setUserInputMode(0);
    }
    
    return (
        <div style={{width: '100%', height: '100%'}} onClick={handleLeftClick} onContextMenu={handleRightClick}>
            <div style={{display: visible ? 'block' : 'none'}}>
            {dialogueText?.[dialogueTextIndex]?.['speaker'] && <div className={styles.speaker} ref={speakerRef}>{dialogueText[dialogueTextIndex]['speaker']}</div>}
            <div className={styles.dialogueBox}>{dialogueText?.[dialogueTextIndex]?.text}</div>
            {userInputMode === 1 && options.length > 0 && <OptionBox options={options} selectedIndex={selectedIndex} onSelect={clickSelect}/>}
            </div>
            {/* {
                userInputMode === 2 && 
                <ContentInputForm 
                    lowerBound={lowerBound} 
                    upperBound={upperBound} 
                    submitFunc={handleSubmitInput} 
                    inputValue={inputValue}
                    setInputValue={setInputValue}
                    typeCheck={typeCheck}/>} */}
        </div>
    )
}

export default DialogueBox;