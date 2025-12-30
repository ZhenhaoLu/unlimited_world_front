import React, { useEffect, useState, useRef } from "react";
import styles from './useItem.module.css';

function UseItemComponent({ closeItemWindow, allItems }) {
    const page_length = 15;

    const [interact, setInteract] = useState(true);

    const [itemList, setItemList] = useState(allItems);
    const [totalPage, setTotalPage] = useState(Math.ceil(allItems.length / page_length));
    const [currentPage, setCurrentPage] = useState(1);
    const [displayList, setDisplayList] = useState(allItems.slice(0, page_length));
    const [selectedIndex, setSelectedIndex] = useState(null);
    const [descriptionBox, setDescriptionBox] = useState('');

    const [showDropNumberInput, setShowDropNumberWindow] = useState(false);
    const [dropNumber, setDropNumber] = useState('');

    const pageJumpInputRef = useRef(null);

    /**
     * 设置（更新后的）背包物品数据（已事先按照字母顺序排列）
     * @param {Array} newItemData [{"name", "number"}]
     */
    const setItemData = (newItemData) => {
        setItemList(newItemData);
        setTotalPage(Math.floor(newItemData.length / page_length));
        setCurrentPage(0);
        setDisplayList(newItemData.slice(0, page_length));
        setInteract(true);
    };

    const handleItemClick = async (index) => {
        if (interact) {
            setSelectedIndex(index);
            const res = await window.pywebview.api.get_item_description(displayList[index].item_id);
            setDescriptionBox(res);
        }
    };

    const handleRightClick = (event) => {
        event.preventDefault();
    };

    const handlePrevPageClick = () => {
        if (currentPage > 1) {
            let newPage = currentPage - 1;
            if (pageJumpInputRef.current) {
                pageJumpInputRef.current.value = newPage;
            }
            setCurrentPage(newPage);
            setSelectedIndex(null);
            setDescriptionBox('');
            setDisplayList(itemList.slice((newPage - 1) * page_length, newPage * page_length));
        }
    };

    const handleNextPageClick = () => {
        if (totalPage > 1 && currentPage < totalPage) {
            let newPage = currentPage + 1;
            if (pageJumpInputRef.current) {
                pageJumpInputRef.current.value = newPage;
            }
            setCurrentPage(newPage);
            setSelectedIndex(null);
            setDescriptionBox('');
            setDisplayList(itemList.slice((newPage - 1) * page_length, newPage * page_length));
        }
    };

    const handleJumpClick = () => {
        const inputValue = pageJumpInputRef.current.value;
        const target = Number(inputValue)
        if (Number.isInteger(target) && String(target) === inputValue && target > 0 && target <= totalPage && target !== currentPage) {
            setCurrentPage(target);
            setSelectedIndex(null);
            setDescriptionBox('');
            setDisplayList(itemList.slice((target - 1) * page_length, target * page_length));
        }
    };

    const handleUseClick = async () => {
        if(selectedIndex == null){
            return;
        }
        setInteract(false);
        await window.pywebview.api.use_selected_item(displayList[selectedIndex].item_id);
        closeItemWindow();
    };

    const handleDropClick = async () => {
        if(selectedIndex == null){
            return;
        }
        setShowDropNumberWindow(true);
        setDropNumber(0);
        // setInteract(false);
        // 弹出新的额外窗口
        // await window.pywebview.api.function_name(selectedItemId)
    }

    const handleDropNumberChange = (e) => {
        const v = e.target.value;
        if (/^\d*$/.test(v) && Number(v) <= displayList[selectedIndex].number && Number(v) > 0) {
            setDropNumber(v);
        }
    };

    const dropConfirm = async () => {
        setInteract(false);
        await window.pywebview.api.drop_selected_item(displayList[selectedIndex].item_id, dropNumber);
        closeItemWindow();
    }

    const returnToItemBagPage = () => {
        setShowDropNumberWindow(false);
        setDropNumber('');
    }


    useEffect(() => {
        setInteract(true);

        window.reactApi.setItemData = setItemData;

        return () => {
            delete window.reactApi.setItemData;
        }
    }, []);

    return (
        <div>
            {showDropNumberInput && <div className={styles.overlay_container} onContextMenu={handleRightClick}>
                <div className={styles.confirm_dialog}>
                    丢弃数量：<input
                        type="text" className={styles.confirm_input} value={dropNumber}
                        onChange={handleDropNumberChange}
                    />/{displayList[selectedIndex].number}
                    <button className={styles.give_up_button} onClick={returnToItemBagPage}>放弃</button>
                    <button className={styles.confirm_button} onClick={dropConfirm}>确认丢弃</button>
                </div>
            </div>}
            <div className={styles.item_list_container} onContextMenu={handleRightClick}>
                <div className={styles.item_list_header}>
                    <div className={styles.item_list_header_left}>物品名称</div>
                    <div className={styles.item_list_header_right}>持有数量</div>
                </div>

                <div className={styles.item_list_content}>
                    {displayList.map((item, index) => (
                        <div
                            key={index}
                            className={`${styles.item_row} ${selectedIndex === index ? styles.item_row_selected : ''}`}
                            onClick={() => handleItemClick(index)}
                            style={{
                                cursor: item.name ? 'pointer' : 'default',
                                opacity: item.name ? 1 : 0.3
                            }}
                        >
                            <div className={styles.item_row_name}>{item.name || '---'}</div>
                            <div className={styles.item_row_number}>
                                {item.number !== '' ? item.number : '---'}
                            </div>
                        </div>
                    ))}
                </div>

                <div className={styles.descriptionBox}>{descriptionBox}</div>

                <div className={styles.item_list_footer}>

                    <div className={styles.item_list_footer_left}>
                        <button className={styles.btn} onClick={closeItemWindow}>
                            关闭背包
                        </button>
                    </div>

                    <div className={styles.item_list_footer_center}>
                        <div className={styles.pagination_controls}>
                            <button className={styles.btn} onClick={handlePrevPageClick}>
                                &lt;&lt;
                            </button>

                            <div className={styles.page_input_group}>
                                <input ref={pageJumpInputRef} type="text" className={styles.page_input}
                                    defaultValue="1" onContextMenu={handleRightClick}
                                />
                                <span className={styles.page_total}>/ {totalPage}</span>
                            </div>

                            <button className={styles.btn} onClick={handleJumpClick}>跳转</button>
                            <button className={styles.btn} onClick={handleNextPageClick}>&gt;&gt;</button>
                        </div>
                    </div>

                    <div className={styles.item_list_footer_right}>
                        <button className={`${styles.btn} ${styles.btn_primary}`} onClick={handleUseClick}>
                            使用
                        </button>

                        <button className={`${styles.btn} ${styles.btn_danger}`} onClick={handleDropClick}>
                            丢弃
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UseItemComponent;