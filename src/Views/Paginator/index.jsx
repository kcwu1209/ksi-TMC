import { useState } from "react";
import Paginator from "../../Component/Pagination";

const Index = () => {
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(5);
    const handlePageChange = (page) => {
        setPage(page);
    }
    const handlePageSizeChange = (pageSize) => {
        setPageSize(pageSize);
    }
    return (
        <div>
            <Paginator totalRecords={60}
                pageSize={pageSize} rowsPerPageOptions={[5, 20, 50]} page={page} onPageChange={handlePageChange} onPageSizeChange={handlePageSizeChange} />

            <div className="mt-4 py-2 col-span-12">
                <div className="mt-4 py-2">
                    <div>1.引入方式</div>
                    <div className="my-2">import Paginator from "../../Component/Pagination"</div>
                </div>
                <div className="mt-4 py-2">
                    <div>2.元件宣告</div>
                    <div>&lt;Paginator &#123;...PaginatorProps&#125;/&gt;</div>
                </div>
                <div className="mt-4 py-2">
                    <div>3.Props</div>
                    <div>&#123;<br />
                        totalRecords:資料總筆數,<br />
                        pageSize:一頁要顯示幾筆資料,<br />
                        rowsPerPageOptions:pageSize的選項清單,<br />
                        page:目前到第幾頁，0-based,<br />
                        onPageChange:換頁的監聽事件,<br />
                        onPageSizeChange:更換PageSize的監聽事件,<br />
                        &#125;</div>
                </div>
                <div className="mt-4 py-2">
                    <div>4.使用說明</div>
                    <div>&#8226;&nbsp;Props皆必填</div>
                    <div>&#8226;&nbsp;page的值由0開始</div>
                    <div>&#8226;&nbsp;在實作onPageSizeChange時要記得手動把page設為0，第一頁</div>
                    <div>&#8226;&nbsp;rowsPerPageOptions裡的選項值其中一個一定要和page的初始值一樣</div>
                </div>
            </div>
        </div>

    )
}

export default Index;