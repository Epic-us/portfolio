// @ts-check
/** [time, inspection frame, chapter, title RU, caption RU, title EN, caption EN]
 * @type {Array<[number,number,number,string,string,string,string]>} */
export const steps=[
  [0,0,0,"Начало","","Start",""],
  [2.1,4,1,"Подготовка","Кран ставит пустой контейнер в зону погрузки.","Preparation","The crane sets an empty container down in the loading bay."],
  [5.1,6.2,2,"Двери открываются","Захват отпускает контейнер. Погрузчик подъезжает к поддону.","Doors open","The spreader releases the container. A forklift approaches the pallet."],
  [7.55,8.65,2,"Подъём поддона","Вилы входят под поддон. Сверху — коробка с тормозным диском.","Pallet pickup","The forks slide under the pallet. Your brake disc is in the yellow box."],
  [9.19,11.1,2,"Погрузка","Погрузчик ставит поддон внутрь и опускает вилы.","Loading","The forklift places the pallet inside and lowers its forks."],
  [13,15.65,2,"Закрытие дверей","Погрузчик отъезжает. Створки закрываются.","Doors close","The forklift reverses clear and the doors close."],
  [16.3,17.87,3,"Захват","Кран опускает раму и фиксирует замки на четырёх углах.","Locking on","The spreader lowers onto the four corners and locks in place."],
  [18.11,19.55,3,"Подъём","Лебёдка выбирает тросы и поднимает контейнер над причалом.","Hoisting","The winch reels in the cables and lifts the container off the quay."],
  [20.53,22.4,3,"Перенос на судно","Тележка движется вдоль стрелы к месту на палубе.","Ship loading","The trolley travels along the boom to the open slot on deck."],
  [24.58,26.76,3,"На палубе","Кран опускает контейнер на судно. Замки открываются, рама уходит вверх.","On deck","The container settles on deck. The locks release and the spreader rises."],
  [28.5,30.18,4,"Отход от причала","Контейнеровоз покидает порт Амстердама.","Departure","The container ship leaves Amsterdam."],
  [31.9,33.74,4,"Морской путь","Амстердам → Санкт-Петербург · Пример маршрута","Sea crossing","Amsterdam → Saint Petersburg · Sample route"],
  [35.64,37.2,4,"Швартовка","Судно встаёт под разгрузку. К причалу подъезжает тягач.","Arrival","The ship docks and a truck pulls up alongside."],
  [38.28,40.38,5,"Снятие с борта","Портовый кран захватывает контейнер и поднимает его с палубы.","Unloading","The port crane locks onto the container and lifts it off the ship."],
  [41.94,44,5,"Судно → берег","Тележка возвращается к причалу и выравнивает груз над полуприцепом.","Ship to shore","The trolley returns to the quay and lines up over the trailer."],
  [45.82,47.75,5,"На полуприцеп","Контейнер опускается на платформу. Кран освобождает углы.","Onto the trailer","The container settles onto the trailer. The crane releases its locks."],
  [49,52.2,6,"Доставка на склад","Тягач везёт контейнер из порта к воротам склада.","By road","The truck heads from the port to the warehouse."],
  [56.09,57.88,7,"Приёмка","Машина остановилась. Двери открываются перед погрузчиком.","Receiving","The truck stops and the container doors open."],
  [58.5,60,7,"Захват поддона","Вилы поднимаются до уровня пола контейнера и входят под поддон.","Fork alignment","The forks rise to floor level and slide under the pallet."],
  [62.1,63.94,7,"Выгрузка","Погрузчик вынимает поддон и опускает его у линии сортировки.","Unloading","The forklift extracts the pallet and lowers it beside the sorting line."],
  [65.6,67.9,8,"На конвейер","Захват снимает верхнюю коробку с поддона и ставит её на ролики.","Onto the belt","The gripper lifts your box from the pallet and places it on the rollers."],
  [69.2,70.99,8,"Сортировка","Сканер считывает штрихкод. Заказ направляется в ваш пункт выдачи.","Sorting","The scanner reads the barcode and routes your order to the pickup point."],
  [71.55,73.78,9,"Погрузка в фургон","Ролики подают коробку в кузов. Задняя шторка закрывается.","Van loading","The rollers guide the box into the van. The rear shutter closes."],
  [75.54,78,9,"До пункта выдачи","Фургон везёт заказ от склада к вашему пункту выдачи.","Local delivery","The van takes your order from the warehouse to your pickup point."],
  [80.52,81.88,9,"Заказ на месте","Фургон остановился у пункта выдачи. Шторка открывается.","At the door","The van has arrived at the pickup point. Its rear shutter opens."],
  [82.55,84.43,10,"Заказ<br>приехал","Вы называете номер заказа и получаете коробку. Осталось проверить деталь.","It’s here","You give your order number and collect the box. Time to check the part."],
  [86.25,90,11,"Деталь<br>у вас","Вы открываете коробку. Внутри — тот самый тормозной диск.","In your<br>hands","You open the box. Inside is the very brake disc you ordered."]
];
export const duration=90;
export const chapters=steps.filter((s,i)=>!i||steps[i-1][2]!==s[2]);
export const chapterNames={
  ru:['Начало','Причал','Погрузчик','Кран','Морем','Разгрузка','Тягач','Склад','Сортировка','Фургон','Пункт выдачи','Заказ получен'],
  en:['Start','Quay','Forklift','Crane','At sea','Unloading','Truck','Warehouse','Sorting','Delivery van','Pickup point','Order collected']
};
