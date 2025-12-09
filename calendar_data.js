require('./gh_calendar.scss');
require('./gh_calendar.js');


export default class CalendarData {
  constructor() {

  }

  /*------------------------------- FIELD TEMPLATE --------------------------------------*/
  getTemplate() {
    return {
      constructor: 'action',
        name: 'Calendar',
        icon: 'calendar',
        type: 'calendar',
        model: {
          field_id: 0,
          field_name: 'Calendar',
          data_type: 'calendar',
          field_value: 'menu',
          data_model: {
            use_duration: false,
            interpretation: [{
                src: 'form',
                id: 'default',
                settings: {
                    editable: 1,
                    show_field_name: 0,
                    show_field: 1
                }
            }, {
                src: 'table',
                id: 'icon',
                settings: {
                    editable: 0,
                    show_field_name: 0,
                    show_field: 1
                  }
              }]
          }
        }
    };
  }

  getSettings(scope, settingType, fieldModels) {
        
    return [
      {
        title: 'Options',
        type: 'general_setting',
        icon: 'menu',
        columns_list: [
          [],
          [
            {
              title: 'Main Settings',
              type: 'header'
            },{
            type: 'ghElement',
            property: 'data_model.source_app_id',
            data_model: function (fieldModel) {
              return {
                field_name: 'Source App',
                name_space: 'source_app',
                data_type: 'app',
                data_model: {
                  // app_id: scope.appId,
                  current_app : false,
                  interpretation : [{
                    src: 'form',
                    id: 'with_text',
                    settings:{
                      editable: 1,
                      show_field_name: 1,
                      show_field: 1
                    }
                  }]
                }
              };
            }
          },{
            type: 'ghElement',
            property: 'data_model.table_settings.action',
            data_model: function () {
              return {
                data_model:{
                  options:[
                    {
                      name: 'Open item',
                      value: 'open_item'
                    }, {
                      name: 'None',
                      value: ''
                    }
                  ]
                },
                field_name: 'Item action',
                name_space: 'item_action',
                data_type: 'text_opt'
              };
            }
          },{
            type: 'ghElement',
            property: 'data_model.itemsConfig.displayFieldId',
            onInit: function (settingScope) {
              settingScope.$watch('fieldModel.data_model.source_app_id', function(newVal, oldVal) {
                settingScope.field_model.data_model.app_id = settingScope.fieldModel.data_model.source_app_id;
                if (!newVal) {
                  settingScope.fieldModel.data_model.itemsConfig = {};
                  settingScope.fieldModel.data_model.itemsStyles = [];
                  settingScope.fieldModel.data_model.groups = [];
                  settingScope.fieldModel.data_model.itselfFilterFieldId = null;
                }
              });
            },
            data_model: function (fieldModel) {
              return {
                data_model:{
                  app_id: fieldModel.data_model.source_app_id
                },
                field_name: 'Event name',
                name_space: 'event_name',                                                                                                          
                data_type: 'field'
              };
            }
          },{
            type: 'ghElement',
            property: 'data_model.itemsConfig.startFieldId',
            onInit: function (settingScope) {
              settingScope.$watch('fieldModel.data_model.source_app_id', function() {
                settingScope.field_model.data_model.app_id = settingScope.fieldModel.data_model.source_app_id;
              });
            },
            data_model: function (fieldModel) {
              return {
                data_model:{
                  app_id: fieldModel.data_model.source_app_id
                },
                field_name: 'Start field',
                name_space: 'start_field',                                                                                                                              
                data_type: 'field'
              };
            }
          },
          {
            type: 'ghElement',
            property: 'data_model.use_duration',
            data_model: function () {
              return {
                field_name: 'Use Duration',
                name_space: 'use_duration',
                data_type: 'boolean'
              };
            }
          },
          {
            type: 'ghElement',
            property: 'data_model.itemsConfig.endDateFieldId',
            showIf: '!data_model.use_duration',
            onInit: function (settingScope) {
              settingScope.$watch('fieldModel.data_model.source_app_id', function() {
                settingScope.field_model.data_model.app_id = settingScope.fieldModel.data_model.source_app_id;
              });
            },
            data_model: function (fieldModel) {
              return {
                data_model:{
                  app_id: fieldModel.data_model.source_app_id
                },
                field_name: 'End Date',
                name_space: 'end_date',                                                                                                                                                  
                data_type: 'field'
              };
            }
          },{
            type: 'ghElement',
            property: 'data_model.itemsConfig.durationFieldId',
            showIf: 'data_model.use_duration',
            onInit: function (settingScope) {
              settingScope.$watch('fieldModel.data_model.source_app_id', function() {
                settingScope.field_model.data_model.app_id = settingScope.fieldModel.data_model.source_app_id;
              });
            },
            data_model: function (fieldModel) {
              return {
                data_model:{
                  app_id: fieldModel.data_model.source_app_id
                },
                field_name: 'Duration',
                name_space: 'duration',                                                                                                                                                  
                data_type: 'field'
              };
            }
          },
          {
            title: 'View template',
            type: 'header'
          },
          //------------------------------------
          {
            type: 'ghElement',
            property: 'data_model.view_id',
            onInit: function (settingScope) {
                scope.$watch(function () {
                    return scope.fieldModel.data_model.source_app_id;
                }, function(newValue) {
                    settingScope.field_model.data_model.app_id = newValue;
                });
            },
            data_model: function (fieldModel) {
                return {
                    data_model:{
                        app_id: fieldModel.data_model.source_app_id
                    },
              field_name: 'View name',
                            name_space: 'view_name',                                                                                      
                    data_type: 'view_list'
                };
            }
        }
          ], [
            {
              title: 'Items Styles Settings',
              type: 'header'
            },{
              type: 'html',
              data_model: function (fieldModel) {
                return {
                  patterns: [{
                    property: 'color',
                    prop_name: 'Text color',
                    type: 'color',
                    display: true,
                    data_model:function(option){}
                  }, {
                    property: 'background-color',
                    prop_name: 'Background color',
                    type: 'color',
                    display: true,
                    data_model:function(option){}
                  }, {
                      property: 'filters_list',
                      prop_name: 'Conditions',
                      type: 'filter_table',
                      display: true,
                      data_model:function(option, scope) {
                        scope.appId = fieldModel.data_model.source_app_id;

                        option.filters_list ? scope.filters_list = option.filters_list : scope.filters_list = option.filters_list = [];

                      },
                    }
                  ]
                };
              },
              control:
                '<gh-option-table items="fieldModel.data_model.itemsStyles" pattern="field_model.patterns"></gh-option-table>'
            }
          ]
        ]
      }
    ];
  }

  getInterpretation(gudhub, value){
    return [{
      id: 'default',
      name: 'Default', 
      content: ()=> 
        '<gh-calendar gh-field="field_model.data_model" class="gh-calendar-element"></gh-calendar>'
    },{
      id: 'icon',
      name: 'Icon', 
      content: ()=> 
        '<span gh-icon="date 0fb5ff 45px none"></span>'
    },{
      id:'value',
      name: 'Value',
      content: () => value
    }];
  }

}


//-- Export to angular environment
angular.module('calendarData', [])

    .factory('calendar', function($q) {
      const calendarData = new CalendarData();

        return {     
          getTemplate: function () {
            return calendarData.getTemplate();
          },

          getSettings: function (scope, settingType, fieldModels){
            return calendarData.getSettings(scope, settingType, fieldModels)
          },

          getInterpretation: function (gudhub, value) {
            return calendarData.getInterpretation(gudhub, value);
          }
      }
    })
