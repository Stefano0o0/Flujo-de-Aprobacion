/**
 * @NApiVersion 2.1
 * @NScriptType UserEventScript
 */
define(['N/log', 'N/ui', 'N/record', 'N/search'],

    (log, ui, record, search) => {

        const { serverWidget } = ui

        /**
         * Defines the function definition that is executed before record is loaded.
         * @param {Object} scriptContext
         * @param {Record} scriptContext.newRecord - New record
         * @param {string} scriptContext.type - Trigger type; use values from the context.UserEventType enum
         * @param {Form} scriptContext.form - Current form
         * @param {ServletRequest} scriptContext.request - HTTP request information sent from the browser for a client action only.
         * @since 2015.2
         */
        const beforeLoad = (scriptContext) => {

            log.debug('Iniciando uret, creando botón')

            let form = scriptContext.form;

            form.clientScriptModulePath = './LMRY.FlujoAprobacion.CLNT.js'

            if (scriptContext.type !== scriptContext.UserEventType.VIEW) return;

            let rec = scriptContext.newRecord

            let status = rec.getValue({ fieldId: 'approvalstatus' })

            if (status !== '2') return;
            let approvalFlowStatus = rec.getValue({ fieldId: 'custbody2'})
            if (approvalFlowStatus != '2') {
                let buttonPayment = form.getButton({
                    id: 'payment'
                })
                buttonPayment.isDisabled = true;
            }
            form.addButton({
                id: 'custpage_approve_button',
                label: 'Aprobar',
                functionName: 'approveRecord'
            })
        }

        /**
         * Defines the function definition that is executed before record is submitted.
         * @param {Object} scriptContext
         * @param {Record} scriptContext.newRecord - New record
         * @param {Record} scriptContext.oldRecord - Old record
         * @param {string} scriptContext.type - Trigger type; use values from the context.UserEventType enum
         * @since 2015.2
         */
        const beforeSubmit = (scriptContext) => {

            let rec = scriptContext.newRecord;
            let recordSearch = search.create({
                type: 'customrecord_lmry_approval_flow',
                filters: [
                    ['custrecord_lmry_transaction', 'is', rec.id]
                ],
                columns: []
            })
            let searchResult = recordSearch.run().getRange(0, 1);
            if (searchResult.length > 0){
                log.debug('Ya hay un registro existente')
                return;
            }
            let approvalFlowRecord = record.create({
                type: 'customrecord_lmry_approval_flow',
                isDynamic: true
            })
            approvalFlowRecord.setValue({
                fieldId: 'custrecord_lmry_transaction',
                value: rec.id
            })
            let saveRecordId = approvalFlowRecord.save();
            log.debug('se creó un registro nuevo', saveRecordId)
        }

        /**
         * Defines the function definition that is executed after record is submitted.
         * @param {Object} scriptContext
         * @param {Record} scriptContext.newRecord - New record
         * @param {Record} scriptContext.oldRecord - Old record
         * @param {string} scriptContext.type - Trigger type; use values from the context.UserEventType enum
         * @since 2015.2
         */
        const afterSubmit = (scriptContext) => {

        }

        return { beforeLoad, beforeSubmit, afterSubmit }

    });
