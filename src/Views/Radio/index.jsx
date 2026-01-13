import { faker } from "@faker-js/faker";
import RadioGroup from "../../Component/Radio";
import { useState } from "react";

const items1 = [];
const covers = ["封面", "封底"];
for (let i = 0; i < 2; i++) {
  const name = covers[i % 2];
  items1.push({
    DESC: name,
    KEY: i,
    disabled: false,
  });
}
const items2 = [];
for (let i = 0; i < 5; i++) {
  const name = faker.person.fullName();
  items2.push({
    DESC: name,
    KEY: i,
    disabled: false,
  });
}
const items3 = [];
for (let i = 0; i < 5; i++) {
  const name = faker.person.fullName();
  items3.push({
    DESC: name,
    KEY: i,
    disabled: i % 2 == 0,
  });
}
const Index = () => {
  const [basicSelectedValue, setBasicSelectedValue] = useState(null);
  const [disabledSelectedValue, setDisabledSelectedValue] = useState("2");
  const [partialDisabledSelectedValue, setPartialDisabledSelectedValue] =
    useState("2");
  return (
    <div>
      <div className="my-2">
        <h3>Basic</h3>
        <RadioGroup
          items={items1}
          selectedValue={basicSelectedValue}
          onSelectedValue={setBasicSelectedValue}
        />
        <div className="mt-1">當下的值:{basicSelectedValue}</div>
      </div>
      <div className="my-2">
        <h3>全部disabled並帶入預設值</h3>
        <RadioGroup
          items={items2}
          selectedValue={disabledSelectedValue}
          onSelectedValue={setDisabledSelectedValue}
          disabled
        />
        <div className="mt-1">當下的值:{disabledSelectedValue}</div>
      </div>
      <div className="my-2">
        <h3>部分disabled並帶入預設值</h3>
        <RadioGroup
          items={items3}
          selectedValue={partialDisabledSelectedValue}
          onSelectedValue={setPartialDisabledSelectedValue}
        />
        <div className="mt-1">當下的值:{partialDisabledSelectedValue}</div>
      </div>

      <div className="mt-4 py-2">
        <div className="mt-4 py-2">
          <div>1.引入方式</div>
          <div className="my-2">
            import RadioGroup from '../../Component/Radio'
          </div>
        </div>
        <div className="mt-4 py-2">
          <div>2.元件宣告</div>
          <div>&lt;RadioGroup &#123;...RadioGroupProps&#125;/&gt;</div>
        </div>
        <div className="mt-4 py-2">
          <div>3.Props</div>
          <div>
            &#123;
            <br />
            items:選項資料，為array of
            object，text為顯示的文字，value為選的值，disabled為此選項是否要被禁止選取,
            <br />
            disabled:此RadioGroup是否要全部被禁止選取,
            <br />
            onSelectedValue:將選中的選項值帶入綁定的值,
            <br />
            selectedValue:綁定的選中值,
            <br />
            &#125;
          </div>
        </div>
        <div className="mt-4 py-2">
          <div>4.使用說明</div>
          <div>&#8226;&nbsp;items及onSelectedValue為必填</div>
          <div>&#8226;&nbsp;綁定的值必須是字串或數字</div>
          <div>&#8226;&nbsp;選項資料中的value必須是字串或數字</div>
          <div>
            &#8226;&nbsp;Props中disabled屬性優先度大於每個選項資料裡的disabled，意思是Props中的disabled若為true，會忽略每個選項資料裡的disabled的設定
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
