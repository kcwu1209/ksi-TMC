import CheckboxGroup from "../../Component/Checkbox";
import { faker } from '@faker-js/faker';
import { useState } from "react";

const items1 = [];
for (let i = 0; i < 5; i++) {
    const name = faker.person.fullName();
    items1.push({
        text: name,
        value: i,
        disabled: false,
        selected: false
    })
}

const items2 = [];
for (let i = 0; i < 5; i++) {
    const name = faker.person.fullName();
    items2.push({
        text: name,
        value: i,
        disabled: false,
        selected: i % 2 == 0
    })
}

const items3 = [];
for (let i = 0; i < 5; i++) {
    const name = faker.person.fullName();
    items3.push({
        text: name,
        value: i,
        disabled: i % 2 == 0,
        selected: i % 2 == 0
    })
}
const Index = () => {
    const [basicItems, setBasicItems] = useState(items1);
    const [selectedDisabledItems, setSelectedDisabledItems] = useState(items2);
    const [partialSelectedDisabledItems, setPartialSelectedDisabledItems] = useState(items3);

    //勾選取值
    const basicSelectedItems = basicItems.filter(x => x.selected == true).map(x => x.value).join(',');
    const disabledSelectedItems = selectedDisabledItems.filter(x => x.selected == true).map(x => x.value).join(',');
    const partialSelectedItems = partialSelectedDisabledItems.filter(x => x.selected == true).map(x => x.value).join(',');

    return (
        <div>
            <div className="my-2">
                <h3>Basic</h3>
                <CheckboxGroup items={basicItems} onSetItems={setBasicItems} />
                <div className='mt-1'>當下的11值:{basicSelectedItems}</div>
            </div>
            <div className="my-2">
                <h3>全部disabled並帶入預設值</h3>
                <CheckboxGroup items={selectedDisabledItems} onSetItems={setSelectedDisabledItems} disabled />
                <div className='mt-1'>當下的值:{disabledSelectedItems}</div>
            </div>
            <div className="my-2">
                <h3>部分disabled並帶入預設值</h3>
                <CheckboxGroup items={partialSelectedDisabledItems} onSetItems={setPartialSelectedDisabledItems} />
                <div className='mt-1'>當下的值:{partialSelectedItems}</div>
            </div>

            <div className="mt-4 py-2">
                <div>CheckboxGroup</div>
                <div className="mt-4 py-2">
                    <div>1.引入方式</div>
                    <div className="my-2">import CheckboxGroup from "../../Component/Checkbox"</div>
                </div>
                <div className="mt-4 py-2">
                    <div>2.元件宣告</div>
                    <div>&lt;CheckboxGroup &#123;...CheckboxGroupProps&#125;/&gt;</div>
                </div>
                <div className="mt-4 py-2">
                    <div>3.Props</div>
                    <div>&#123;<br />
                        items:選項資料，為array of object，text為顯示的文字，value為選的值，disabled為此選項是否要被禁止選取,selected為此選項是否有被選中,<br />
                        onSetItems:綁定的items的Change Function<br />
                        disabled:此CheckboxGroup是否要全部被禁止選取,<br />
                        &#125;</div>
                </div>
                <div className="my-4 py-2">
                    <div>4.使用說明</div>
                    <div>&#8226;&nbsp;items及onSetItems為必填</div>
                    <div>&#8226;&nbsp;選項資料中的value必須是字串或數字</div>
                    <div>&#8226;&nbsp;Props中disabled屬性優先度大於每個選項資料裡的disabled，意思是Props中的disabled若為true，會忽略每個選項資料裡的disabled的設定</div>
                    <div>&#8226;&nbsp;勾選取值的程式:[items].filter(x =&gt; x.selected == true).map(x =&gt; x.value)</div>
                </div>



                <div>Checkbox</div>
                <div className="mt-4 py-2">
                    <div>1.引入方式</div>
                    <div className="my-2">import Checkbox from "../../Component/Checkbox"</div>
                </div>
                <div className="mt-4 py-2">
                    <div>2.元件宣告</div>
                    <div>&lt;Checkbox &#123;...CheckboxProps&#125;/&gt;</div>
                </div>
                <div className="mt-4 py-2">
                    <div>3.Props</div>
                    <div>&#123;<br />
                        text:要顯示的文字,<br />
                        value:選的值<br />
                        disabled:此選項是否要被禁止選取,<br />
                        onChange:一般input checkbox的onChange,<br />
                        checked:顯示是否要被勾選,<br/>
                        &#125;</div>
                </div>
                <div className="mt-4 py-2">
                    <div>4.使用說明</div>
                    <div>&#8226;&nbsp;onChange及checked為必填</div>
                </div>
            </div>
        </div>
    )
}

export default Index;