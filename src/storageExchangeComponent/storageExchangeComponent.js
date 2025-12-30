import React, { useEffect, useState } from "react";
import styles from './storageExchangeComponent.module.css';

function StorageExchangeComponent({ closeItemWindow, allLeftItems, allRightItems, initialWeightContent }) {
    const itemsPerPage = 10;

    const [interact, setInteract] = useState(false);
    const [descriptionBox, setDescriptionBox] = useState('');

    const [leftItems, setLeftItems] = useState(allLeftItems);
    const [leftDisplayList, setLeftDisplayList] = useState(allLeftItems.slice(0, itemsPerPage));
    const [leftPage, setLeftPage] = useState(1);
    const [totalLeftPage, setTotalLeftPage] = useState(Math.ceil(allLeftItems.length / itemsPerPage));
    const [leftSelectedIndex, setLeftSelectedIndex] = useState(null);
    const [leftJumpInput, setLeftJumpInput] = useState('1');

    const [rightItems, setRightItems] = useState(allRightItems);
    const [rightDisplayList, setRightDisplayList] = useState(allRightItems.slice(0, itemsPerPage));
    const [rightPage, setRightPage] = useState(1);
    const [totalRightPage, setTotalRightPage] = useState(Math.ceil(allRightItems.length / itemsPerPage));
    const [rightSelectedIndex, setRightSelectedIndex] = useState(null);
    const [rightJumpInput, setRightJumpInput] = useState('1');

    const [weightContent, setWeightContent] = useState(initialWeightContent);

    const [showConfirmWindow, setShowConfirmWindow] = useState(false);
    const [transferNumber, setTransferNumber] = useState('1');
    const [confirmWindowUpperBound, setConfirmWindowUpperBound] = useState(null);

    const [showMessageWindow, setShowMessageWindow] = useState(false);
    const [message, setMessage] = useState(null);


    const handleExit = () => {
        closeItemWindow();
    };

    const handleBagToStorage = () => {
        if (leftSelectedIndex !== null){
            setShowConfirmWindow(true);
            setTransferNumber('1');
            setConfirmWindowUpperBound(leftDisplayList[leftSelectedIndex].number);
        }
        // await window.pywebview.api.bag_to_storage(leftDisplayList[leftSelectedIndex].item_id);
        // TODO: bag to storage，之后重新刷新
    };

    const handleStorageToBag = () => {
        if (rightSelectedIndex !== null){
            setShowConfirmWindow(true);
            setTransferNumber('1');
            setConfirmWindowUpperBound(rightDisplayList[rightSelectedIndex].number);
        }
    }

    const handleLeftSelect = async (index) => {
        if (interact) {
            setRightSelectedIndex(null);
            setLeftSelectedIndex(index);
            const description = await window.pywebview.api.get_item_description(leftDisplayList[index].item_id);
            setDescriptionBox(description);
        }
    };

    const handleLeftPrevPage = () => {
        if (leftPage > 1) {
            let newPage = leftPage - 1;
            setLeftJumpInput(newPage);
            setLeftPage(newPage);
            setLeftSelectedIndex(null);
            if (rightSelectedIndex == null) {
                setDescriptionBox('');
            }
            setLeftDisplayList(leftItems.slice((newPage - 1) * itemsPerPage, newPage * itemsPerPage));
        }
    };

    const handleLeftNextPage = () => {
        if (totalLeftPage > 1 && leftPage < totalLeftPage) {
            let newPage = leftPage + 1;
            setLeftJumpInput(newPage);
            setLeftPage(newPage);
            setLeftSelectedIndex(null);
            if (rightSelectedIndex == null) {
                setDescriptionBox('');
            }
            setLeftDisplayList(leftItems.slice((newPage - 1) * itemsPerPage, newPage * itemsPerPage));
        }
    };

    const handleLeftJump = () => {
        const target = Number(leftJumpInput);
        if (Number.isInteger(target) && String(target) === leftJumpInput && target > 0 && target <= totalLeftPage && target !== leftPage) {
            setLeftPage(target);
            setLeftSelectedIndex(null);
            if (rightSelectedIndex == null) {
                setDescriptionBox('');
            }
            setLeftDisplayList(leftItems.slice((target - 1) * itemsPerPage, target * itemsPerPage));
        }
    };

    const handleRightSelect = async (index) => {
        if (interact) {
            setLeftSelectedIndex(null);
            setRightSelectedIndex(index);
            const description = await window.pywebview.api.get_item_description(rightDisplayList[index].item_id);
            setDescriptionBox(description);
        }
    };

    const handleRightPrevPage = () => {
        if (rightPage > 1) {
            let newPage = rightPage - 1;
            setRightJumpInput(newPage);
            setRightPage(newPage);
            setRightSelectedIndex(null);
            if (leftSelectedIndex == null) {
                setDescriptionBox('');
            }
            setRightDisplayList(rightItems.slice((newPage - 1) * itemsPerPage, newPage * itemsPerPage));
        }
    };

    const handleRightNextPage = () => {
        if (totalRightPage > 1 && rightPage < totalRightPage) {
            let newPage = rightPage + 1;
            setRightJumpInput(newPage);
            setRightPage(newPage);
            setRightSelectedIndex(null);
            if (leftSelectedIndex == null) {
                setDescriptionBox('');
            }
            setRightDisplayList(rightItems.slice((newPage - 1) * itemsPerPage, newPage * itemsPerPage));
        }
    };

    const handleRightJump = () => {
        const target = Number(rightJumpInput);
        if (Number.isInteger(target) && String(target) === rightJumpInput && target > 0 && target <= totalRightPage && target !== rightPage) {
            setRightPage(target);
            setRightSelectedIndex(null);
            if (leftSelectedIndex == null) {
                setDescriptionBox('');
            }
            setRightDisplayList(rightItems.slice((target - 1) * itemsPerPage, target * itemsPerPage));
        }
    };

    const updateItemLists = (newLeftItems, newRightItems, newWeightContent) => {
        setLeftItems(newLeftItems);
        setLeftPage(1);
        setTotalLeftPage(Math.ceil(newLeftItems.length / itemsPerPage));
        setLeftDisplayList(newLeftItems.slice(0, itemsPerPage));
        setLeftSelectedIndex(null);
        setLeftJumpInput('1');

        setRightItems(newRightItems);
        setRightPage(1);
        setTotalRightPage(Math.ceil(newRightItems.length / itemsPerPage));
        setRightDisplayList(newRightItems.slice(0, itemsPerPage));
        setRightSelectedIndex(null);
        setRightJumpInput('1');

        setDescriptionBox('');
        setWeightContent(newWeightContent);
    }

    const handleLeftJumpInputChange = (e) => {
        const v = e.target.value;
        if (/^\d*$/.test(v) && Number(v) <= totalLeftPage && Number(v) > 0) {
            setLeftJumpInput(v);
        }
    };

    const handleRightJumpInputChange = (e) => {
        const v = e.target.value;
        if (/^\d*$/.test(v) && Number(v) <= totalRightPage && Number(v) > 0) {
            setRightJumpInput(v);
        }
    };

    const handleRightClick = (event) => {
        event.preventDefault();
    };

    const handleTransferNumberChange = (e) => {
        const v = e.target.value;
        if (/^\d*$/.test(v) && Number(v) > 0 && Number(v) <= confirmWindowUpperBound) {
            setTransferNumber(v);
        }
    }

    const handleTransfer = async () => {
        setInteract(false);
        setShowConfirmWindow(false);
        if (leftSelectedIndex !== null){
            await window.pywebview.api.bag_to_storage(leftDisplayList[leftSelectedIndex].item_id, transferNumber);
        }else {
            await window.pywebview.api.storage_to_bag(rightDisplayList[rightSelectedIndex].item_id, transferNumber);
        }
        setInteract(true);
    }

    const handleCancelTransfer = () => {
        setShowConfirmWindow(false);
    }

    const handleConfirmMessage = () => {
        setMessage(null);
        setShowMessageWindow(false);
    }

    const setMessageWindow = (newMessage) => {
        setInteract(true);
        setMessage(newMessage);
        setShowMessageWindow(true);
    }

    // useEffect(() => {
    //     console.log("Interact: " + interact)
    // }, [interact]);

    useEffect(() => {
        setInteract(true);
        window.reactApi.updateItemLists = updateItemLists;
        window.reactApi.setMessageWindow = setMessageWindow;
        return () => {
            delete window.reactApi.updateItemLists;
            delete window.reactApi.setMessageWindow;
        }
    }, []);

    return (
        <div style={{height: "100%"}}>
            {showMessageWindow && message && 
            <div className={styles.overlay_container} onContextMenu={handleRightClick} onClick={handleConfirmMessage}>
                <div className={styles.overlayContent}>{message}</div>
            </div>
            }
            {showConfirmWindow && <div className={styles.overlay_container} onContextMenu={handleRightClick}>
                <div className={styles.confirm_dialog}>
                    转移数量：<input
                        type="text" className={styles.confirm_input} value={transferNumber}
                        onChange={handleTransferNumberChange}
                    />/{confirmWindowUpperBound}
                    <button className={styles.give_up_button} onClick={handleCancelTransfer}>取消</button>
                    <button className={styles.confirm_button} onClick={handleTransfer}>确认</button>
                </div>
            </div>}
            <div className={styles.container} onContextMenu={handleRightClick}>
                <div className={styles.topSection}>
                    <button className={styles.exitButton} onClick={handleExit}>退出仓库</button>
                    <div className={styles.indexText}>
                        负重: {weightContent}
                    </div>
                    <div className={styles.descriptionBoxArea}>{descriptionBox}</div>
                </div>
                <div className={styles.bottomSection}>
                    <div className={styles.leftPanel}>
                        <div className={styles.header}>
                            <div className={styles.nameColumn}>名称</div>
                            <div className={styles.weightColumn}>重量</div>
                            <div className={styles.numberColumn}>数量</div>
                        </div>

                        <div className={styles.itemList}>
                            {leftItems.map((item, index) => (
                                <div
                                    key={item.item_id}
                                    className={`${styles.itemRow} ${leftSelectedIndex === index ? styles.selectedRow : ''}`}
                                    onClick={() => handleLeftSelect(index)}
                                >
                                    <div className={styles.nameColumn}>{item.name || '---'}</div>
                                    <div className={styles.weightColumn}>{item.weight ?? '---'}</div>
                                    <div className={styles.numberColumn}>{item.number || '---'}</div>
                                </div>
                            ))}
                        </div>

                        <div className={styles.footer}>
                            <div className={styles.paginationControls}>
                                <button className={styles.pageButton} onClick={handleLeftPrevPage}>&lt;&lt;</button>
                                <input type="text"
                                    className={styles.pageInput}
                                    value={leftJumpInput}
                                    onChange={handleLeftJumpInputChange} />
                                <span className={styles.totalPages}>/{totalLeftPage}</span>
                                <button className={styles.pageButton} onClick={handleLeftNextPage}>&gt;&gt;</button>
                                <button className={styles.jumpButton} onClick={handleLeftJump}>跳转</button>
                            </div>
                            <button className={styles.actionButton} onClick={handleBagToStorage}>存入</button>
                        </div>

                    </div>

                    <div className={styles.divider}></div>

                    <div className={styles.rightPanel}>
                        <div className={styles.header}>
                            <div className={styles.nameColumn}>名称</div>
                            <div className={styles.weightColumn}>重量</div>
                            <div className={styles.numberColumn}>数量</div>
                        </div>

                        <div className={styles.itemList}>
                            {rightItems.map((item, index) => (
                                <div
                                    key={item.item_id}
                                    className={`${styles.itemRow} ${rightSelectedIndex === index ? styles.selectedRow : ''}`}
                                    onClick={() => handleRightSelect(index)}
                                >
                                    <div className={styles.nameColumn}>{item.name || '---'}</div>
                                    <div className={styles.weightColumn}>{item.weight || '---'}</div>
                                    <div className={styles.numberColumn}>{item.number || '---'}</div>
                                </div>
                            ))}
                        </div>

                        <div className={styles.footer}>
                            <div className={styles.paginationControls}>
                                <button className={styles.pageButton} onClick={handleRightPrevPage}>&lt;&lt;</button>
                                <input
                                    type="text"
                                    className={styles.pageInput}
                                    value={rightJumpInput}
                                    onChange={handleRightJumpInputChange}
                                />
                                <span className={styles.totalPages}>/{totalRightPage}</span>
                                <button className={styles.pageButton} onClick={handleRightNextPage}>&gt;&gt;</button>
                                <button className={styles.jumpButton} onClick={handleRightJump}>跳转</button>
                            </div>

                            <button className={styles.actionButton} onClick={handleStorageToBag}>取出</button>
                        </div>

                    </div>
                </div>
            </div></div>
    );
};

export default StorageExchangeComponent;