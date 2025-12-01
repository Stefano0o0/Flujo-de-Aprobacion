/**
 * @NApiVersion 2.1
 * @NScriptType Suitelet
 */
define(['N/log', 'N/record', 'N/search', 'N/runtime', 'N/ui'],

    (log, record, search, runtime, ui) => {

        const { serverWidget } = ui;

        /**
         * Defines the Suitelet script trigger point.
         * @param {Object} scriptContext
         * @param {ServerRequest} scriptContext.request - Incoming request
         * @param {ServerResponse} scriptContext.response - Suitelet response
         * @since 2015.2
         */
        class FormHelper {
            constructor(title) {
                this.form = serverWidget.createForm({ title: title })
            }

            addField(id, label, type, source = null, container = null) {
                return this.form.addField({
                    id: id, label: label, type: type, source: source, container: container
                })
            }

            addSubmitButton(label) {
                this.form.addSubmitButton({ label: label })
            }

            addFieldGroup(id, label) {
                this.form.addFieldGroup({ id: id, label: label })
            }
            addButton(id, label, functionName) {
                this.form.addButton({
                    id: id, label: label, functionName: functionName
                })
            }
            addSublist(id, label, type, tab = null) {
                return this.form.addSublist({
                    id: id, label: label, type: type, tab: tab
                })
            }
            addSublistField(options) {
                return this.form.addSublistField(options)
            }

        }

        class DataHelper {
            constructor(transactionId, userId, transactionType) {
                this.transactionId = transactionId
                this.userId = userId
                this.transactionType = transactionType
            }

            getUserData() {
                let userSearch = record.load({
                    type: 'employee',
                    id: this.userId,
                })
                let userData = {
                    id: userSearch.id,
                    name: userSearch.getValue({ fieldId: 'entityid' }),
                    department: userSearch.getText({ fieldId: 'department' }),
                    approvalRole: userSearch.getText({ fieldId: 'custentity1' })
                }
                return userData
            }

            getTransactionData() {
                let transactionData = []
                let transactionSearch = record.load({
                    type: this.transactionType,
                    id: this.transactionId
                })
                let lineCount = transactionSearch.getLineCount({ sublistId: 'item' })
                for (let i = 0; i < lineCount; i++) {
                    let itemLine = {
                        department: transactionSearch.getSublistText({ sublistId: 'item', fieldId: 'department', line: i }),
                        item: transactionSearch.getSublistText({ sublistId: 'item', fieldId: 'item', line: i }),
                        description: transactionSearch.getSublistValue({ sublistId: 'item', fieldId: 'description', line: i }),
                        amount: transactionSearch.getSublistValue({ sublistId: 'item', fieldId: 'amount', line: i }),
                        tax: transactionSearch.getSublistValue({ sublistId: 'item', fieldId: 'taxamount', line: i }),
                        total: transactionSearch.getSublistValue({ sublistId: 'item', fieldId: 'grossamt', line: i }),
                        currency: transactionSearch.getText({ fieldId: 'currency'})
                    }
                    transactionData.push(itemLine)
                }

                return transactionData
            }

            matchLines() {
                let userData = this.getUserData()
                let transactionData = this.getTransactionData()

                let matchedLines = transactionData.filter(line => line.department == userData.department)

                return matchedLines
            }

        }

        const helper = new FormHelper('Flujo de Aprobación')

        const onRequest = (scriptContext) => {


            const { request, response } = scriptContext;

            if (request.method === 'GET') {

                helper.addButton('custpage_approve_button', 'Aprobar', '')
                helper.addButton('custpage_reject_button', 'Rechazar', '')
                let infoGroup = helper.addFieldGroup('custpage_group_info', 'Información Principal')
                let rejectGroup = helper.addFieldGroup('custpage_group_reject', 'Rechazo')
                helper.addField('custpage_user', 'Usuario', 'TEXT', 'employee', 'custpage_group_info').updateDisplayType({
                    displayType: serverWidget.FieldDisplayType.DISABLED
                })
                helper.addField('custpage_approval_role', 'LR - Approval Role', 'TEXT', 'customrecord901', 'custpage_group_info').updateDisplayType({
                    displayType: serverWidget.FieldDisplayType.DISABLED
                })
                helper.addField('custpage_department', 'Departamento', 'TEXT', 'department', 'custpage_group_info').updateDisplayType({
                    displayType: serverWidget.FieldDisplayType.DISABLED
                })
                helper.addField('custpage_bill', 'Factura', 'SELECT', 'transaction', 'custpage_group_info').updateDisplayType({
                    displayType: serverWidget.FieldDisplayType.DISABLED
                })
                helper.addField('custpage_currency', 'Moneda', 'TEXT', 'currency', 'custpage_group_info').updateDisplayType({
                    displayType: serverWidget.FieldDisplayType.DISABLED
                })
                helper.addField('custpage_approve_amount', 'Monto a Aprobar', 'CURRENCY', '', 'custpage_group_info').updateDisplayType({
                    displayType: serverWidget.FieldDisplayType.DISABLED
                })
                helper.addField('custpage_iva_amount', 'Monto de IVA', 'CURRENCY', '', 'custpage_group_info').updateDisplayType({
                    displayType: serverWidget.FieldDisplayType.DISABLED
                })
                helper.addField('custpage_total_amount', 'Monto Total', 'CURRENCY', '', 'custpage_group_info').updateDisplayType({
                    displayType: serverWidget.FieldDisplayType.DISABLED
                })

                helper.addField('custpage_reject_reason', 'Motivo de Rechazo', 'LONGTEXT', '', 'custpage_group_reject')

                let itemSublist = helper.addSublist('custpage_item_sublist', 'Artículos', 'LIST', 'custpage_group_reject')
                itemSublist.addField({
                    id: 'custpage_item_col',
                    label: 'Artículo',
                    type: serverWidget.FieldType.TEXT,
                    source: 'item'
                })
                itemSublist.addField({
                    id: 'custpage_description_col',
                    label: 'Descripción',
                    type: serverWidget.FieldType.TEXT
                })
                itemSublist.addField({
                    id: 'custpage_quantity_ntax',
                    label: 'Monto sin impuestos',
                    type: serverWidget.FieldType.CURRENCY
                })
                itemSublist.addField({
                    id: 'custpage_iva_col',
                    label: 'IVA',
                    type: serverWidget.FieldType.CURRENCY
                })
                itemSublist.addField({
                    id: 'custpage_total_col',
                    label: 'Monto total',
                    type: serverWidget.FieldType.CURRENCY
                })

                let userId = request.parameters.userId
                let transactionId = request.parameters.transactionId
                let transactionType = request.parameters.transactionType

                let dataHelper = new DataHelper(transactionId, userId, transactionType)
                let transactionData = dataHelper.getTransactionData()
                let userData = dataHelper.getUserData()
                let lines = dataHelper.matchLines()
                log.debug('TransactionData', transactionData)
                log.debug('UserData', userData)
                log.debug('Matched Lines', lines)

                helper.form.getField({ id: 'custpage_user' }).defaultValue = userData.name
                helper.form.getField({ id: 'custpage_approval_role' }).defaultValue = userData.approvalRole
                helper.form.getField({ id: 'custpage_department' }).defaultValue = userData.department

                let billField = helper.form.getField({ id: 'custpage_bill' })
                billField.defaultValue = transactionId

                let approveAmount = 0.0
                let ivaAmount = 0.0
                let totalAmount = 0.0

                let sublist = helper.form.getSublist({ id: 'custpage_item_sublist' })
                lines.forEach((line, index) => {
                    log.debug('Datos: ', {description: line.description, amount: line.amount, tax: line.tax, total: line.total})
                    sublist.setSublistValue({
                        id: 'custpage_item_col',
                        line: index,
                        value: line.item ? line.item.toString() : ''
                    });
                    sublist.setSublistValue({
                        id: 'custpage_description_col',
                        line: index,
                        value: line.description ? line.description.toString() : ' - '
                    });
                    sublist.setSublistValue({
                        id: 'custpage_quantity_ntax',
                        line: index,
                        value: line.amount ? line.amount.toString() : '0.0'
                    });
                    sublist.setSublistValue({
                        id: 'custpage_iva_col',
                        line: index,
                        value: line.tax ? line.tax.toString() : '0.0'
                    });
                    sublist.setSublistValue({
                        id: 'custpage_total_col',
                        line: index,
                        value: line.total ? line.total.toString() : '0.0'
                    });
                    approveAmount += parseFloat(line.amount || 0);
                    ivaAmount += parseFloat(line.tax || 0);
                    totalAmount += parseFloat(line.total || 0);

                })

                helper.form.getField({ id: 'custpage_currency' }).defaultValue = transactionData.length > 0 ? transactionData[0].currency : ''
                helper.form.getField({ id: 'custpage_approve_amount' }).defaultValue = approveAmount.toFixed(2)
                helper.form.getField({ id: 'custpage_iva_amount' }).defaultValue = ivaAmount.toFixed(2)
                helper.form.getField({ id: 'custpage_total_amount' }).defaultValue = totalAmount.toFixed(2)

                response.writePage(helper.form)

            } else if (request.method === 'POST') {

                let billId = request.parameters.custpage_bill
                let userId = request.parameters.userId

                let approveRecordSearch = search.create({
                    type: 'customrecord_lmry_approval_flow',
                    filters: [
                        ['custrecord_lmry_transaction', 'is', billId]
                        
                    ],
                    columns: []
                })
                let searchResult = approveRecordSearch.run().getRange(0, 1)
                if (searchResult.length > 0) {
                    let approveRecordId = searchResult[0].id
                    let approveRecord = record.load({
                        type: 'customrecord_lmry_approval_flow',
                        id: approveRecordId,
                        isDynamic: true
                    })
                }
            }


        }

        return { onRequest }

    });
