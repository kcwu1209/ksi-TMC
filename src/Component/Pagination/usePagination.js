import { useMemo } from "react"

const range = (start, end) => {
    let length = end - start + 1;
    return Array.from({ length }, (_, idx) => idx + start);
};

const usePagination = ({
    totalCount,//總筆數
    pageSize,//一頁的資料筆數
    currentPage//目前頁數
})=>{
    const paginationRange = useMemo(()=>{
        const totalPageCount = Math.ceil(totalCount / pageSize);//需要的頁數
        let tmpCurrentPage = currentPage+1;
        let startPage = tmpCurrentPage - 2;
        if(startPage<=0){
            startPage = 1;
        }
        if(tmpCurrentPage >= totalPageCount -1){
            startPage = totalPageCount - 4;
        }
        if(totalPageCount<5){
            startPage = 1;
        }
        let endPage = tmpCurrentPage + 2;
        if(tmpCurrentPage <=2){
            endPage = 5;
        }
        if(endPage > totalPageCount){
            endPage = totalPageCount;
        }
        return range(startPage, endPage);
    },[currentPage,totalCount,pageSize])

    return paginationRange;
}

export default usePagination;