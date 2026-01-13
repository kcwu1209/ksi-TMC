import Input from "../../Component/Input";
import { useState } from "react";
import RadioGroup from '../../Component/Radio';


const getFileName = (fileValue, isMultiple) => {
    let fileName = '';
    if (fileValue) {
        if (!isMultiple) {
            fileName = fileValue.name;
        }
        else {
            fileName = Array.from(fileValue).map((file) => file.name).join(',')
        }
    }
    return fileName;
}


const Index = () => {
    const [textValue, setTextValue] = useState('測試');
    const [dateValue, setDateValue] = useState('2024-03-04');
    const [maxDateValue, setMaxDateValue] = useState('2024-05-01');
    const [minDateValue, setMinDateValue] = useState('2024-01-01');
    const [emailValue, setEmailValue] = useState('123@gamil.com');
    const [numberValue, setNumberValue] = useState(3);
    const [floatingValue, setFloatingValue] = useState(3);
    const [floatingPointsValue, setFloatingPointsValue] = useState(3);
    const [passwordValue, setPaswordValue] = useState("admin");
    const [telValue, setTelValue] = useState("08-22565478");
    const [timeValue, setTimeValue] = useState("12:30");
    const [fileValue, setFileValue] = useState(null);
    const [isMultipleFile, setIsMultipleFile] = useState('single');
    const [minNumberVaue, setMinNumberValue] = useState(0);
    const [maxNumberVaue, setMaxNumberValue] = useState(10);

    const [invoiceValue, setInvoiceValue] = useState('A12345678');
    const [maskValue, setMaskValue] = useState('123456789');

    return (<div className="grid grid-cols-12 gap-2">
        <div className="col-span-12 sm:col-span-12 md:col-span-3 lg:col-span-3 xl:col-span-3 2xl:col-span-2">
            <h3>Type=Text</h3>
            <Input value={textValue} setValue={setTextValue} type="text" placeholder="測試Placeholder" />
            <div>當下的值:{textValue}</div>
        </div>
        <div className="col-span-12 sm:col-span-12 md:col-span-3 lg:col-span-3 xl:col-span-3 2xl:col-span-2">
            <h3>Type=Email</h3>
            <Input value={emailValue} setValue={setEmailValue} type="email" />
            <div>當下的值:{emailValue}</div>
        </div>
        <div className="col-span-12 sm:col-span-12 md:col-span-3 lg:col-span-3 xl:col-span-3 2xl:col-span-2">
            <h3>Type=Number 限制正整數<br />並顯示千分位</h3>
            <Input value={numberValue} setValue={setNumberValue} type="number" numberFormat="pInteger" isThousandedNumber />
            <div>當下的值:{numberValue}</div>
        </div>
        <div className="col-span-12 sm:col-span-12 md:col-span-3 lg:col-span-3 xl:col-span-3 2xl:col-span-2">
            <h3>Type=Number 限制小數點及最大最小值</h3>
            <h3>數值，設最小值及最大值</h3>
            <div className="my-2">最小值:<Input type='number' value={minNumberVaue} setValue={setMinNumberValue} /></div>
            <div className="my-2">最大值:<Input type='number' value={maxNumberVaue} setValue={setMaxNumberValue} /></div>
            <div className="my-2">小數點位數:</div>
            <Input type='number' value={floatingPointsValue} setValue={setFloatingPointsValue} />
            <div className="my-2">輸入的值:</div>
            <Input value={floatingValue} setValue={setFloatingValue} type="number" numberFormat="float" floatingPoint={floatingPointsValue} min={minNumberVaue} max={maxNumberVaue} />
            <div>當下的值:{floatingValue}</div>
        </div>
        <div className="col-span-12 sm:col-span-12 md:col-span-3 lg:col-span-3 xl:col-span-3 2xl:col-span-2">
            <h3>Type=Password</h3>
            <Input value={passwordValue} setValue={setPaswordValue} type="password" />
            <div>當下的值:{passwordValue}</div>
        </div>
        <div className="col-span-12 sm:col-span-12 md:col-span-3 lg:col-span-3 xl:col-span-3 2xl:col-span-2">
            <h3>Type=Tel</h3>
            <Input value={telValue} setValue={setTelValue} type="tel" />
            <div>當下的值:{telValue}</div>
        </div>
        <div className="col-span-12 sm:col-span-12 md:col-span-3 lg:col-span-3 xl:col-span-3 2xl:col-span-2">
            <h3>Type=Time</h3>
            <Input value={timeValue} setValue={setTimeValue} type="time" />
            <div>當下的值:{timeValue}</div>
        </div>
        <div className="col-span-12 sm:col-span-12 md:col-span-3 lg:col-span-3 xl:col-span-3 2xl:col-span-2">
            <h3>Type=Invoice</h3>
            <Input value={invoiceValue} setValue={setInvoiceValue} type="invoice" />
            <div>當下的值:{invoiceValue}</div>
        </div>
        <div className="col-span-12"></div>
        <div className="col-span-12 sm:col-span-12 md:col-span-3 lg:col-span-3 xl:col-span-3 2xl:col-span-2">
            <h3>Type=file</h3>
            <RadioGroup items={[{ DESC: '單檔', KEY: 'single' }, { DESC: '多檔', KEY: 'multiple' }]} selectedValue={isMultipleFile} onSelectedValue={setIsMultipleFile} />
            <Input type='file' setValue={setFileValue} multiple={isMultipleFile == 'multiple'} />
            <div>當下的檔案名稱:{getFileName(fileValue, isMultipleFile == 'multiple')}</div>
        </div>
        <div className="col-span-12 sm:col-span-12 md:col-span-3 lg:col-span-3 xl:col-span-3 2xl:col-span-2">
            <h3>Type=Date</h3>
            <div className="my-2">最小日期:<Input type='text' value={minDateValue} setValue={setMinDateValue} /></div>
            <div className="my-2">最大日期:<Input type='text' value={maxDateValue} setValue={setMaxDateValue} /></div>
            <Input value={dateValue} setValue={setDateValue} type="date" max={maxDateValue} min={minDateValue} placeholder="選擇日期" />
            <div>當下的值:{dateValue}</div>
        </div>
        <div className="col-span-12 sm:col-span-12 md:col-span-3 lg:col-span-3 xl:col-span-3 2xl:col-span-2">
            <h3>Type=Text 文字遮罩</h3>
            <Input value={maskValue} setValue={setMaskValue} type="text" isMask maskFrom={3} maskCnt={3} />
            <div>當下的值:{maskValue}</div>
        </div>


        <div className="mt-4 py-2 col-span-12">
            <div className="mt-4 py-2">
                <div>1.引入方式</div>
                <div className="my-2">import Input from "../../Component/Input"</div>
            </div>
            <div className="mt-4 py-2">
                <div>2.元件宣告</div>
                <div>&lt;Input &#123;...InputProps&#125;/&gt;</div>
            </div>
            <div className="mt-4 py-2">
                <div>3.Props</div>
                <div>&#123;<br/>
                    value:要綁定的值,<br/>
                    setValue:綁定的值的Change Function<br/>
                    type:Input種類，有text、number、tel、date、time、file、email、invoice(發票格式),<br/>
                    placeholder:輸入說明<br/>
                    multiple:檔案上傳是否多檔,<br/>
                    accept:檔案上傳的副檔格式,<br/>
                    max:number的最大值或是date的最大值,<br/>
                    min:number的最小值或是date的最小值,<br/>
                    isMask:是否要文字遮罩,<br/>
                    maskFrom:文字遮罩要從哪一碼開始遮,<br/>
                    maskCnt:文字遮罩遮幾碼,<br/>
                    numberFormat:number格式，分pInteger(限正整數)、float(可輸入小數點),<br/>
                    floatingPoint:number浮點數位數,<br/>
                    isThousandedNumber:number是否顯示千分位,<br/>
                    id:input的id屬性,<br/>
                &#125;</div>
            </div>
            <div className="mt-4 py-2">
                <div>4.使用說明</div>
                <div>&#8226;&nbsp;value和setValue必填(除了檔案上傳之外)</div>
                <div>&#8226;&nbsp;input type為date，會使用到DatePicker元件</div>
                <div>&#8226;&nbsp;input type為invoice ，格式若不符會清空值</div>
                <div>&#8226;&nbsp;input type為file不須綁定value，只需帶入setValue即可</div>
                <div>&#8226;&nbsp;Input在初始化值時，不會做格式的判斷，須由使用者帶入符合格式的值</div>
            </div>
        </div>
    </div>)
}

export default Index;