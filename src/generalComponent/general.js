import React, {useEffect, useState, useRef} from "react";
import styles from "./general.module.css";
import UseItemComponent from "../useItemComponent/useItem";
import StorageExchangeComponent from "../storageExchangeComponent/storageExchangeComponent";
import ShopComponent from "../shopComponent/shopComponent";

function GeneralComponent(){

    const [backgroundImage, setBackgroundImage] = useState(null);
    const [textContent, setTextContent] = useState([]);
    const [textIndex, setTextIndex] = useState(0);
    const [storyMode, setStoryMode] = useState(0);
    const [isTextContainerVisible, setIsTextContainerVisible] = useState(true);

    const [options, setOptions] = useState([]);
    const [displayOptions, setDisplayOptions] = useState([]);
    const [totalPage, setTotalPage] = useState(1);
    const [currentPage, setCurrentPage] = useState(0);

    const [allBagItems, setAllBagItems] = useState(null);

    const [mapName, setMapName] = useState(null);

    const [weightContent, setWeightContent] = useState('');
    const [storageItemList, setStorageItemList] = useState(null);

    const [shopList, setShopList] = useState(null);
    const [initMoney, setInitMoney] = useState(null);

    const developInitialization = useRef(true);

    const page_number = 5;


    const setMapNameLabel = (newMapName) => {
        console.log(newMapName)
        setMapName(newMapName);
    };


    /**
     * 修改常规界面的背景图片
     * @param {string} base64Image base64格式的背景图片
     */
    const setBackground = (base64Image) => {
        if(base64Image){
            setBackgroundImage(`url(${base64Image})`);
        }else{
            setBackgroundImage(null)
        }
    }

    /**
     * 设置一段文本
     * @param {Array} text 1-n个字符串
     */
    const setText = (text) => {
        console.log(text);
        if(text.length > 0){
            setTextContent(text);
            setTextIndex(0);
            setIsTextContainerVisible(true);
            setStoryMode(1);
        }else{
            console.log("Error: List length is 0");
        }
    };

    /**
     * 开始选择模式
     * @param {Array} selections array of string, 记录所有选项
     * @param {int} pages 总页数
     */
    const setMultiSelections = (selections, totalPageNumber) => {
        if (selections.length > 0){
            setOptions(selections);
            setDisplayOptions(selections.slice(0, page_number));
            setCurrentPage(1);
            setTotalPage(totalPageNumber);
            setIsTextContainerVisible(true);
            setStoryMode(2);
        }else{
            console.log("Error: Empty Selection Array")
        }
    }

    const handleLeftClick = async (event) => {
        if(storyMode === 1){
            if(!isTextContainerVisible){
                setIsTextContainerVisible(true);
            }
            else if(textIndex + 1 < textContent.length){
                setTextIndex(textIndex + 1);
            }else{
                console.log("Text Display Complete. Request for next event");
                setStoryMode(0);
                window.pywebview.api.front_end_interaction_complete();
            }
        }
    };

    const handleRightClick = (event) => {
        event.preventDefault();
        if(storyMode === 1){
            setIsTextContainerVisible(!isTextContainerVisible);
        }
    };

    const handleRightClickDialog = (event) => {
        event.preventDefault();
        if(storyMode === 1 && !isTextContainerVisible){
            setIsTextContainerVisible(true);
        }
    }

    const selectOption = (index) => {
        setStoryMode(0);
        // console.log("Option Selected: " + options[index + (currentPage - 1) * page_number]);
        setOptions([]);
        setDisplayOptions([])
        setTotalPage(1);
        setCurrentPage(1);
        window.pywebview.api.front_end_interaction_complete(options[index + (currentPage - 1) * page_number]);

    }

    const goToNextPage = () => {
        let newPage = currentPage + 1;
        setCurrentPage(currentPage + 1);
        setDisplayOptions(options.slice((newPage - 1) * page_number, newPage * page_number));
        // console.log("New Page = " + newPage);
        // console.log("New Display = " + options.slice(newPage * page_number, newPage * page_number + page_number))
    }

    const goToPrevPage = () => {
        let newPage = currentPage - 1;
        setCurrentPage(currentPage - 1);
        setDisplayOptions(options.slice((newPage - 1) * page_number, newPage * page_number));
        // console.log(options.slice(currentPage * page_number, currentPage * page_number + page_number));
    }

    const openStorageWindow = (bagItems, storageItems, weightString) => {
        setAllBagItems(bagItems);
        setStorageItemList(storageItems);
        setWeightContent(weightString);
        setStoryMode(4);
        setIsTextContainerVisible(false);
    }

    const openBagWindow = (bagItems) => {
        setAllBagItems(bagItems);
        setStoryMode(3);
        setIsTextContainerVisible(false);
    }

    const openShopWindow = (bagItems, shopItems, weightString, playerMoney) => {
        setAllBagItems(bagItems);
        setShopList(shopItems);
        setWeightContent(weightString);
        setInitMoney(playerMoney);
        setIsTextContainerVisible(false);
        setStoryMode(5);
    }

    const closeBagWindow = async () => {
        setStoryMode(0);
        setAllBagItems(null);
        setStorageItemList(null);
        setWeightContent('');
        setInitMoney(null);
        setShopList(null);
        await window.pywebview.api.front_end_interaction_complete();
    }

    useEffect(() => {
        window.reactApi = window.reactApi || {};

        // 装载供python使用的函数
        window.reactApi.setBackground = setBackground;
        window.reactApi.setText = setText;
        window.reactApi.setMultiSelections = setMultiSelections;
        window.reactApi.openBagWindow = openBagWindow;
        window.reactApi.setMapNameLabel = setMapNameLabel;
        window.reactApi.openStorageWindow = openStorageWindow;
        window.reactApi.openShopWindow = openShopWindow;
        if(developInitialization.current){
            developInitialization.current = false;
            window.pywebview.api.front_end_loaded()
        }
        
        return () => {
            if(window.reactApi){
                // 卸载所有供python使用的api
                delete window.reactApi.setBackground;
                delete window.reactApi.setText;
                delete window.reactApi.setMultiSelections;
                delete window.reactApi.openBagWindow;
                delete window.reactApi.setMapNameLabel;
                delete window.reactApi.openStorageWindow;
                delete window.reactApi.openShopWindow;
            }
        };
    }, []);

    return (
        <div className={styles.dialog_container} style={{backgroundImage: backgroundImage}} onClick={handleRightClickDialog} onContextMenu={handleRightClickDialog}>
            {mapName && <div className={styles.map_name_label} style={{visibility: isTextContainerVisible ? 'visible' : 'hidden'}} >{mapName}</div>}
            {textContent?.[textIndex]?.speaker && 
                <div className={styles.speaker} style={{visibility: isTextContainerVisible ? 'visible' : 'hidden'}}>
                    {textContent?.[textIndex]?.speaker}
                </div>
            }
            {storyMode === 2 && options.length > 0 &&
                <div className={styles.optionsBar}>
                    {displayOptions.map(
                        (item, index) => (<div key={index} onClick={() => selectOption(index)} className={styles.option}>{item}</div>)
                    )}
                    {
                        currentPage < totalPage && totalPage > 1 &&
                        <div onClick={goToNextPage} className={styles.option}>之后的选项</div>
                    }
                    {
                        currentPage > 1 &&
                        <div onClick={goToPrevPage} className={styles.option}>之前的选项</div>
                    }
                </div>
            }
            <div 
                className={styles.text_box_container} style={{visibility: isTextContainerVisible ? 'visible' : 'hidden'}} 
                onClick={handleLeftClick} 
                onContextMenu={handleRightClick}
            >
                <div className={styles.text_content}>{textContent?.[textIndex]?.text}</div>
            </div>

            {storyMode === 3 && allBagItems && <UseItemComponent closeItemWindow={closeBagWindow} allItems={allBagItems}/>}
            {
                storyMode === 4 && allBagItems && storageItemList && 
                <StorageExchangeComponent 
                    closeItemWindow={closeBagWindow} 
                    allLeftItems={allBagItems}
                    allRightItems={storageItemList}
                    initialWeightContent={weightContent}
                />
            }
            {
                storyMode === 5 && allBagItems && shopList && initMoney && 
                <ShopComponent 
                    closeItemWindow={closeBagWindow}
                    allLeftItems={allBagItems}
                    allRightItems={shopList}
                    initialWeightContent={weightContent}
                    initialMoney={initMoney}
                />
            }
            
        </div>
    )
}

export default GeneralComponent;