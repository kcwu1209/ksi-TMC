import swal from "../../Common/SweetAlert";

/*
* Ksijs JavaScript Addon
* Common
* 
* @版本:v1.0.0
* @更新日期:
* @說明:
*       共用的JS方法
*       
*/
//擴充String format 
//'{0}{1}'.format('test1','test2'); => 'test1test2'
String.prototype.format = String.prototype.f = function () {
    var s = this,
        i = arguments.length;
    while (i--) {
        s = s.replace(new RegExp('\\{' + i + '\\}', 'gm'), arguments[i]);
    }
    return s;
};


var newDeltaRow = () => {
    var l_dr = new Object();
    l_dr.oldRow = null;
    l_dr.newRow = null;
    return l_dr;
}


var newDeltaDetail = () => {
    var l_d = new Object();
    l_d.id = '';
    l_d.rows = [];
    return l_d;
}

var newDeltaMD = () => {
    var l_d = new Object();
    l_d.searchData = null;
    l_d.prog_No = "" //nvl(window._Prog_No, '');
    l_d.prog_Id = "" //nvl(window._Prog_Id, '');
    l_d.userId = ""; l_d.type = "";
    l_d.masterRow = newDeltaRow();
    l_d.masterRows = [];
    l_d.details = [];
    return l_d;
}

/**
 * QuOther object
 * @typedef {Object} DeltaQuOther
 * @property {string} name - 
 * @property {Object} oldRow - 
 * @returns {DeltaQuOther} 
 */
var newDeltaQuOther = () => {
    var l_d = {
        name: "",
        oldRow: {}
    }

    return l_d;
}

//使用RowId來找到資料在Row Array中的位置
var getRowByField = (a_Field, a_Value, a_srcRows) => {
    if ((a_srcRows == null) || (a_srcRows.length == 0)) return null;
    if (typeof (a_srcRows[0][a_Field]) == "undefined") {
        let msg = '執行getRowByField时a_srcRows[0][{0}]为undefined {1}'.format(a_Field, a_srcRows.toString());
        swal.fire({
            title: msg,
            icon: "warning"
        })
        return null;
    }
    let i = -1;
    for (let l_row in a_srcRows) {
        i++;
        if (a_srcRows[l_row][a_Field] == a_Value)
            return a_srcRows[l_row];
    }
    return null;
}

var newRow = function (a_obj) {
    if (a_obj == null || typeof (a_obj) != 'object')
        return a_obj;
    var l_temp = a_obj.constructor();
    for (var l_key in a_obj)
        l_temp[l_key] = null;
    return l_temp;
}

//找到Row Array中最大RowId
var getMaxRowId = function (a_srcRows) {
    if ((a_srcRows == null) || (a_srcRows.length == 0)) return 0;
    let i = 0;
    for (var l_row in a_srcRows) {
        if (typeof (a_srcRows[l_row]["ROWSEQ"]) == "undefined") {
            // var msg = ksijsLocalized.common.getMaxRowIdUdfMsg.format(a_srcRows[l_row].toString());
            // swal(msg, '', 'warning').catch(swal.noop);
            return -1;
        }
        if (a_srcRows[l_row]["ROWSEQ"] == null) {
            // var msg = ksijsLocalized.common.getMaxRowIdNullMsg.format(a_srcRows[l_row].toString());
            // swal(msg, '', 'warning').catch(swal.noop);
            return -1;
        }
        if (a_srcRows[l_row]["ROWSEQ"] > i)
            i = a_srcRows[l_row]["ROWSEQ"];
    }
    return i;
}

//設定Insert資料的RowId
var setNewRowId = function (a_row, a_srcRows) {
    if (a_row == null) {
        // var msg = ksijsLocalized.common.setNewRowIdMsg1.format(a_row.toString());
        // swal(msg, '', 'warning').catch(swal.noop);
        return false;
    }
    if (a_srcRows == null) {
        a_row["ROWSEQ"] = 0;
        // var msg = ksijsLocalized.common.setNewRowIdMsg2.format(a_srcRows.toString());
        // swal(msg, '', 'warning').catch(swal.noop);
        return false;
    }
    var l_max = getMaxRowId(a_srcRows);
    if (l_max == -1) return false;
    a_row["ROWSEQ"] = l_max + 1;
    return true;
}

//判斷字串是否在陣列中
//a_srcFieldsArr 為陣列
var isInArray = function (a_str, a_srcFieldsArr) {
    if (a_str == null) return false;
    if (a_srcFieldsArr == null) return false;
    for (var l_str in a_srcFieldsArr) {
        if (a_srcFieldsArr[l_str].toUpperCase() == a_str.toUpperCase())
            return true;
    }
    return false;
}

//copy Value with execlude
//排除某些欄位不copy
//a_exec = array of string ['col1','col2','col3']
var copyValueWithExec = function (a_dstObj, a_srcObj, a_exec) {
    if (a_dstObj == null || typeof (a_dstObj) != 'object')
        return;
    if (a_srcObj == null || typeof (a_srcObj) != 'object')
        return;
    for (var l_key in a_srcObj) {
        if (!isInArray(l_key, a_exec))
            a_dstObj[l_key] = a_srcObj[l_key];
    }
}



export { newDeltaRow, newDeltaDetail, newDeltaMD, newDeltaQuOther, getRowByField, newRow, setNewRowId,copyValueWithExec }