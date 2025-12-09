
require('./node_modules/fullcalendar/dist/fullcalendar.js');
require('./full_calendar_plugin.js');

angular.module('ghCalendarModule', ['angular-fullcalendar'])

.directive("ghCalendar", [ function(){
    return {

        scope: {
            dataModel: '=ghField'
        },
        controller: ['$scope', 'PipeService','$filter',  function($scope, PipeService, $filter){
            $scope.events = [];
            
                
                    if($scope.dataModel && $scope.dataModel.source_app_id){
                        var address = {
                            app_id: $scope.dataModel.source_app_id
                        };

                        let updateListen = function(event, items){
                            PipeService.emit('gh_app_get', {}, address);
                        }

                        let updateItems = function(event, res) {
                            $scope.itemOptions = $scope.dataModel;
                            const items = res && Array.isArray(res) ? res : []
                            $scope.items_list = items;
                            getEventsArr(items);
                            $scope.$digest();
                        }

                        PipeService.on('gh_items_update', address, updateListen);
                        PipeService.on('gh_items_get', address, updateItems, $scope).emit('gh_items_get', {}, address);

                        //-- Destroy PipeService
                        $scope.$on('$destroy', function() {
                            PipeService.destroy('gh_items_update',address, updateListen);
                            PipeService.destroy('gh_items_get',address, updateItems);
                        });	
                    }

                    

					
				
                    function getEventsArr(items){
                        $scope.events = [];
                        var eventsArr = [];

                        if(items){

                            items.forEach((element) => {
                                var obj = {};
                                var colorObj = _setEventColors(element);

                                obj = {
                                    backgroundColor : colorObj["background-color"],
                                    textColor : colorObj.color,
                                    item_id : element.item_id,
                                    view_id : $scope.dataModel.view_id,
                                    add_item : false
                                }
                                
                                element.fields.forEach(event => {
                                    if(event.field_id == $scope.dataModel.itemsConfig.displayFieldId){
                                        obj.title = event.field_value
                                    }
                                    if(event.field_id == $scope.dataModel.itemsConfig.startFieldId){
                                        obj.startTime = event.field_value
                                    }
                                    // when use duration mode
                                    if(event.field_id == $scope.dataModel.itemsConfig.durationFieldId && $scope.dataModel.use_duration){
                                        obj.endTime = event.field_value
                                    }
                                    // when use end date mode
                                    if(event.field_id == $scope.dataModel.itemsConfig.endDateFieldId && !$scope.dataModel.use_duration){
                                        obj.endTime = event.field_value
                                    }
                                    if(obj.title && obj.startTime && obj.endTime && !obj.add_item){
                                        obj.app_id = $scope.dataModel.source_app_id
                                        obj.add_item = true;
                                        eventsArr.push(obj)
                                    } 
                                });
                                  
                            })
                        pushEvents(eventsArr)

                        }else{
                            $scope.events = [];
                        }
                        
                    }
                    

                    function pushEvents(eventsArr){
                            for(let i = 0; i < eventsArr.length; i++){
                                if($scope.dataModel.use_duration){
                                    eventsArr[i].start = compareDate(eventsArr[i].startTime)
                                    var endTime = Number(eventsArr[i].endTime) + Number(eventsArr[i].startTime);
                                    eventsArr[i].end = compareDate(endTime);
                                } else {
                                    eventsArr[i].start = compareDate(eventsArr[i].startTime)
                                    eventsArr[i].end = compareDate(eventsArr[i].endTime);
                                }
                                $scope.events.push(eventsArr[i]);
                            }
                        
                    }

                    function compareDate(item_date) {
                        var date_value = Number(item_date);
                        var item_Date = new Date(date_value);
                        return item_Date;  
                    }

                    function _setEventColors(item){
                        var itemDefaultStyles ={
                            "background-color" : "#3a87ad",
                            "color" : "#ffffff"
                        };
                       
                        var selectedStyle = $scope.dataModel.itemsStyles.find((_curStyle) => ($filter('advanced')([item], _curStyle.filters_list)).length);
                        
                        if(selectedStyle){
                            itemDefaultStyles = selectedStyle
                        }

                        return itemDefaultStyles;
                    }

             $scope.eventInfo = function(event){
                // console.log(event)
            }

            
        }],

        templateUrl: '/gh_elements/calendar/calendar.tmp.html',

    }
}])
