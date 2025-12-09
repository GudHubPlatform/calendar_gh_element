
(function () { 
    'use strict';

    var $ = require('./node_modules/jquery/dist/jquery.js');

angular.module('angular-fullcalendar',[])
    .value('CALENDAR_DEFAULTS',{
        locale:'en'
    })
    .directive('fc',['CALENDAR_DEFAULTS','$location','$timeout','PipeService', '$window', fcDirectiveFn]);

function fcDirectiveFn(CALENDAR_DEFAULTS, $location, $timeout, PipeService, $window) {
    return {
        restrict : 'A',
        scope : {
            eventSource : '=ngModel',options : '=fcOptions', itemList: '=itemList', itemSettings: '=itemConfigs'
        },
        link:function (scope, elm) {
            // debugger
            var calendar;
            var viewMode;
            var defaultDate = null;
            const maxMobileRes = 800;
            scope.SelectedEvent = null;
            init();
            scope.$watch('eventSource', watchDirective,true);
            scope.$watch('options',watchDirective,true);
            scope.$on('$destroy', function () { destroy();});
            function init() {     
                if (!calendar) {
                   calendar = $(elm).html('');
                }
                calendar.fullCalendar(getOptions(scope.options));
                if($window.innerWidth <= maxMobileRes){
                    viewMode = 'listWeek'
                }
                else if(!viewMode){
                    viewMode = 'month'
                }
            }
            function destroy() {
              if(calendar && calendar.fullCalendar){
                  calendar.fullCalendar('destroy');
              }
            }
            function getOptions(options) {
                console.log(window, "WINDOW")
                return angular.extend(CALENDAR_DEFAULTS,{
                        events:scope.eventSource,
                        // selectable: true,
                        // navLinks: true, // can click day/week names to navigate views
                        editable: true, // enable draggable events
                        eventLimit: true,  // allow "more" link when too many events
                        timezone: 'local',
                        // height: "parent",
                        nowIndicator: true,
                        defaultView: viewMode,
                        allDay: true,
                        defaultDate: defaultDate,
                        // scrollTime: '00:00', // undo default 6am scrollTime
                        // forceEventDuration: true,
                        // defaultTimedEventDuration: '05:00:00',
                        // eventDurationEditable: false,
                        header: {
                            left: 'prev,next',
                            center: 'title',
                            right: 'month,agendaWeek,agendaDay,listWeek'
                        },
                        eventClick: function(event){ 
                            $timeout(function () { // We use timeout in order to change location after the window.history.go(-1) it runs after windowDestroy
                                $location.path('act/open_item/' + event.app_id + '/' + event.view_id + '/' + event.item_id);
                            }, 0);
                        },
                        
                        eventDragStop: function(event, jsEvent, ui, view){
                            // console.log({event, jsEvent, ui, view})
                        },
                        //change view mode on btn click
                        viewRender: function(view){
                            defaultDate = new Date();
                            viewMode = view.name
                        },

                        // all modes when user drag event
                        eventDrop: function(event){    
                            updateItem(event)
                        },
                        // week and day mode when user resize event duration
                        eventResize: function(event){
                            updateItem(event)
                        }, 

                    },options);
            }
            function watchDirective(newOptions,oldOptions) {
                if (newOptions !== oldOptions) {
                    destroy();
                    init();
                } else if ((newOptions && angular.isUndefined(calendar))) {
                    init();
                } else if ((newOptions && !angular.isUndefined(calendar))){
                    destroy();
                    init();
                }
            }
            function updateItem (event){
                var changedStartDate = new Date(event.start)
                var changedStartDateMS = changedStartDate.getTime()
                var changedEndDate = new Date(event.end)
                var changedEndDateMS = changedEndDate.getTime()
                //open calendar at change date
                defaultDate = changedEndDate;
                var updateItemObj = {}
                scope.itemList.forEach(element => {
                    if(element.item_id == event.item_id){
                        updateItemObj = element;
                        updateItemObj.app_id = event.app_id;
                        updateItemObj.fields.forEach(item =>{
                            if(item.field_id == scope.itemSettings.itemsConfig.startFieldId){
                                updateItemObj.new_value = changedStartDateMS
                                updateItemObj.field_id = item.field_id
                            }
                            if(!scope.itemSettings.use_duration){
                                // change event end date
                                if(item.field_id == scope.itemSettings.itemsConfig.endDateFieldId){
                                    updateItemObj.new_value = changedEndDateMS
                                    updateItemObj.field_id = item.field_id
                                }
                            } else if(scope.itemSettings.use_duration && viewMode != 'month'){
                                // change event duration in week and day mode
                                if(item.field_id == scope.itemSettings.itemsConfig.durationFieldId){
                                    updateItemObj.new_value = changedEndDateMS - changedStartDateMS
                                    updateItemObj.field_id = item.field_id
                                }
                            }

                        })
                    }
                });


                PipeService.emit('gh_value_set', {}, updateItemObj)
            }
        }
    };

}

}());