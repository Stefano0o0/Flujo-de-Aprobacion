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
                helper.addField('custpage_bill', 'Factura', 'TEXT', '', 'custpage_group_info').updateDisplayType({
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
                    type: serverWidget.FieldType.SELECT, 
                    source: 'item' 
                })
                itemSublist.addField({
                    id: 'custpage_description_col',
                    label: 'Descripción',
                    type: serverWidget.FieldType.TEXTAREA
                })
                itemSublist.addField({
                    id: 'custpage_quantity_ntax',
                    label: 'Monto sin impuestos',
                    type: serverWidget.FieldType.CURRENCY
                })
                itemSublist.addField({
                    id: 'custpage_tax_col',
                    label: 'Impuesto',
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
                response.writePage(helper.form)

            }


        }

        return { onRequest }

    });
