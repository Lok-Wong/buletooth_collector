import React, {
  useState,
  useEffect,
  useRef,
} from 'react';
import {
  Alert,
  StyleSheet,
  View,
  Text,
  PermissionsAndroid,
  Dimensions,
  ToastAndroid,
  Keyboard,
  BackHandler,
  AppState,
  KeyboardAvoidingView,
} from 'react-native';

import { Button, TextInput } from 'react-native-paper';

import BluetoothSerial, { isConnected } from 'react-native-bluetooth-serial-next'
import moment from 'moment'
import RNFS, { appendFile } from 'react-native-fs'
import { TouchableOpacity, TouchableWithoutFeedback, GestureHandlerRootView } from 'react-native-gesture-handler';
import Geolocation from 'react-native-geolocation-service';
import RNBluetoothClassic, {
  BluetoothDevice
} from 'react-native-bluetooth-classic';
import { t } from 'i18next';
import { Picker } from '@react-native-picker/picker';
import { get } from 'react-native/Libraries/TurboModule/TurboModuleRegistry';


const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

const App = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [autoScanning, setAutoScanning] = useState(true);
  const [list, setList] = useState([]);
  const stopRef = useRef(true);
  const longitudeRef = useRef();
  const latitudeRef = useRef();
  const [pageType, setPageType] = useState(4)
  const [userNum, setUserNum] = useState()
  const [locations, setLocations] = useState()

  const [humanA, setHumanA] = useState(1)
  const [compactCarA, setCompactCarA] = useState(1)
  const [motorCycleA, setMotoCycleA] = useState(1)
  const [taxtA, setTaxtA] = useState(1)
  const [middleBusA, setMiddleBusA] = useState(1)
  const [hugeBusA, setHugeBusA] = useState(1)
  const [tourBusA, setTourBusA] = useState(1)
  const [truckA, setTruckA] = useState(1)
  const [hugeTruckA, setHugeTruckA] = useState(1)
  const [otherA, setOtherA] = useState(1)
  const [resverA, setResverA] = useState(1)

  const [humanB, setHumanB] = useState(1)
  const [compactCarB, setCompactCarB] = useState(1)
  const [motorCycleB, setMotoCycleB] = useState(1)
  const [taxtB, setTaxtB] = useState(1)
  const [middleBusB, setMiddleBusB] = useState(1)
  const [hugeBusB, setHugeBusB] = useState(1)
  const [tourBusB, setTourBusB] = useState(1)
  const [truckB, setTruckB] = useState(1)
  const [hugeTruckB, setHugeTruckB] = useState(1)
  const [otherB, setOtherB] = useState(1)
  const [resverB, setResverB] = useState(1)


  const [compactCarC, setCompactCarC] = useState(1)
  const [motorCycleC, setMotoCycleC] = useState(1)
  const [taxtC, setTaxtC] = useState(1)
  const [middleBusC, setMiddleBusC] = useState(1)
  const [hugeBusC, setHugeBusC] = useState(1)
  const [tourBusC, setTourBusC] = useState(1)
  const [truckC, setTruckC] = useState(1)
  const [hugeTruckC, setHugeTruckC] = useState(1)
  const [otherC, setOtherC] = useState(1)
  const [resverC, setResverC] = useState(1)


  const [compactCarD, setCompactCarD] = useState(1)
  const [motorCycleD, setMotoCycleD] = useState(1)
  const [taxtD, setTaxtD] = useState(1)
  const [middleBusD, setMiddleBusD] = useState(1)
  const [hugeBusD, setHugeBusD] = useState(1)
  const [tourBusD, setTourBusD] = useState(1)
  const [truckD, setTruckD] = useState(1)
  const [hugeTruckD, setHugeTruckD] = useState(1)
  const [otherD, setOtherD] = useState(1)
  const [resverD, setResverD] = useState(1)

  const [isLogged, setIsLogged] = useState(false)
  const [typeA, setTypeA] = useState()
  const [typeB, setTypeB] = useState()
  const [typeC, setTypeC] = useState()
  const [typeD, setTypeD] = useState()

  const [positionA, setPositionA] = useState()
  const [positionB, setPositionB] = useState()
  const [positionC, setPositionC] = useState()
  const [positionD, setPositionD] = useState()

  const [yearD, setYearD] = useState(new Date().getFullYear().toString())
  const [monthD, setMonthD] = useState()
  const [dayD, setDayD] = useState()
  const [startTimeD, setStartTimeD] = useState()
  const [endTimeD, setEndTimeD] = useState()

  const [startTime, setStartTime] = useState()

  const appState = useRef(AppState.currentState);
  const [appStateVisible, setAppStateVisible] = useState(appState.current);

  checkStartTimeLength = () => {
    if (typeof startTimeD == 'undefined') {
      return false
    }
    if (startTimeD.length === 6) {
      return true
    }
    return false
  }

  creatFolder = async () => {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        {
          title: "Permission",
          message: "swahiliPodcast needs to read storage "
        }
      );
      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        //DO SOMETHING
        // get a list of files and directories in the main bundle
        RNFS.readDir(RNFS.ExternalStorageDirectoryPath) // On Android, use "RNFS.DocumentDirectoryPath" (MainBundlePath is not defined)
          .then((result) => {
            //
            let appFolder = 'UMTEC/TravelCounting2022'
            let path = RNFS.ExternalStorageDirectoryPath + '/' + appFolder;
            RNFS.mkdir(path).catch((error) => { console.log(error) })
          })
          .catch((err) => {
            console.log(err.message, err.code);
          });
      } else {
        console.log(
          "Permission Denied!",
          "You need to give  permission to see contacts"
        );
      }
    } catch (err) {
      console.log(err);
    }
  }


  getFinLocationPermission = async () => {
    const abc = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      {
        title: "Permission",
        message: "swahiliPodcast needs to read storage "
      }
    );
    console.log(abc)
  }

  // useEffect(() => {
  //   const subscription = AppState.addEventListener("change", nextAppState => {
  //     if (
  //       appState.current.match(/inactive|background/) &&
  //       nextAppState === "active"
  //     ) {
  //       startDiscovery()
  //     }

  //     if (
  //       appState.current.match(/inactive|active/) &&
  //       nextAppState === "background"
  //     ) {
  //       cancelDiscoverys()

  //     }

  //     appState.current = nextAppState;
  //     setAppStateVisible(appState.current);
  //   });

  //   return () => {
  //     subscription.remove();
  //   };
  // }, []);

  useEffect(() => {
    const backAction = () => {
      Alert.alert("注意", "你真的要退出程序嗎？", [
        {
          text: "取消",
          onPress: () => null,
          style: "cancel"
        },
        { text: "是的", onPress: () => BackHandler.exitApp() }
      ]);
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, []);


  // requestAccessFineLocationPermission = async () => {
  //   const granted = await PermissionsAndroid.request(
  //     PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
  //     {
  //       title: 'Access fine location required for discovery',
  //       message:
  //         'In order to perform discovery, you must enable/allow ' +
  //         'fine location access.',
  //       buttonNeutral: 'Ask Me Later"',
  //       buttonNegative: 'Cancel',
  //       buttonPositive: 'OK'
  //     }
  //   );
  //   if (granted === PermissionsAndroid.RESULTS.GRANTED) {
  //     console.log('PermissionsAndroid RESULTS GRANTED')
  //   } else {
  //     console.log('no')
  //   }
  //   return granted === PermissionsAndroid.RESULTS.GRANTED;
  // };

  // startDiscovery = async () => {
  //   stopRef.current = false

  //   setAutoScanning(true)

  //   while (stopRef.current === false) {

  //     try {
  //       setIsScanning(true)
  //       let devices = await RNBluetoothClassic.startDiscovery();
  //       const folderPath = RNFS.ExternalStorageDirectoryPath + `/UMTEC/TravelCounting2024/${userNum}/`
  //       const path = RNFS.ExternalStorageDirectoryPath + `/UMTEC/TravelCounting2024/${userNum}/${userNum}-${locations.toLowerCase()}-${startTime}-buleTooth.csv`
  //       const deviceList = []

  //       console.log("devices", devices)

  //       devices.map((res) => {
  //         bleList = [
  //           res._nativeDevice.address,
  //           res._nativeDevice.majorClass,
  //           res._nativeDevice.name,
  //           res._nativeDevice.BlueToothType,
  //           res._nativeDevice.extra.rssi,
  //           moment().format('MMMM DD YYYY,h:mm:ss a'),
  //           // latitudeRef.current,
  //           // longitudeRef.current,
  //           userNum,
  //           locations
  //         ];
  //         deviceList.push(bleList)
  //         setList(prev => [...prev, bleList])
  //       }
  //       );


  //       const rowString = deviceList.map(res =>
  //         `${res[0]},${res[1]},${res[2]},${res[3]},${res[4]},${res[5]},${res[6]},${res[7]},${res[8]},${res[9]}\n`).join('')

  //       RNFS.appendFile(path, rowString, 'utf8')
  //         .then((res) => {
  //         })
  //         .catch((err) => {
  //           RNFS.mkdir(folderPath)
  //           RNFS.writeFile(path, rowString, 'utf8')
  //             .then((res) => {
  //             })
  //             .catch((err) => {
  //               console.warn('err: ' + err)
  //             })
  //         })
  //       // if (stopRef.current === true) {
  //       // await setIsScanning(false)
  //       // console.log('break')
  //       // stopRef.current = false
  //       // Geolocation.stopObserving()
  //       // break;
  //       // }
  //     }
  //     catch (err) {
  //       Alert.alert(
  //         'Error',
  //         "Error happen, Please restart the app.",
  //         [
  //           {
  //             text: 'Cancel',
  //             onPress: () => { },
  //             style: 'cancel'
  //           }
  //         ]
  //       )
  //     }
  //   }
  // }

  // cancelDiscoverys = async () => {
  //   stopRef.current = true
  //   setAutoScanning(false)

  //   try {
  //     let cancelled = await RNBluetoothClassic.cancelDiscovery();
  //   } catch (error) {
  //     Toast.show({
  //       text: `Error occurred while attempting to cancel discover devices`,
  //       duration: 2000
  //     });
  //   }
  // }


  rednerStatus = () => {
    switch (stopRef.current) {
      case false:
        return (
          <Text style={[styles.statusTextStyles, { color: 'green' }]}>
            scanning...
          </Text>
        );
      default:
        return (
          <Text style={styles.statusTextStyles}>
            noEvent
          </Text>
        );
    }
  }


  CountFunc = async (type, way, position, col, date, startTimes, endTimes) => {
    {
      permissions = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        {
          title: 'Access file writting',
          message:
            'In order to write file, you must enable/allow ' +
            'write file access.',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK'
        }
      )
      // const permission = PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE)
      if (permissions != "granted") {
        setHumanA(1)
        setCompactCarA(1)
        setMotoCycleA(1)
        setTaxtA(1)
        setMiddleBusA(1)
        setHugeBusA(1)
        setTourBusA(1)
        setTruckA(1)
        setHugeTruckA(1)
        setOtherA(1)
        setResverA(1)
        setHumanB(1)
        setCompactCarB(1)
        setMotoCycleB(1)
        setTaxtB(1)
        setMiddleBusB(1)
        setHugeBusB(1)
        setTourBusB(1)
        setTruckB(1)
        setHugeTruckB(1)
        setOtherB(1)
        setResverB(1)
        setCompactCarC(1)
        setMotoCycleC(1)
        setTaxtC(1)
        setMiddleBusC(1)
        setHugeBusC(1)
        setTourBusC(1)
        setTruckC(1)
        setHugeTruckC(1)
        setOtherC(1)
        setResverC(1)
        setCompactCarD(1)
        setMotoCycleD(1)
        setTaxtD(1)
        setMiddleBusD(1)
        setHugeBusD(1)
        setTourBusD(1)
        setTruckD(1)
        setHugeTruckD(1)
        setOtherD(1)
        setResverD(1)
        Alert.alert('需要權限', '請允許儲存權限，請聯絡你的督導。', [
          {
            text: '知道',
            onPress: () => console.log('Cancel Pressed'),
            style: 'cancel',
          },
        ]);
        return;
      }

      const month = ((new Date().getMonth() + 1).toString().length === 1 ? `0${new Date().getMonth() + 1}` : new Date().getMonth() + 1)
      const day = ((new Date().getDate()).toString().length === 1 ? `0${new Date().getDate()}` : new Date().getDate())
      const year = (new Date().getFullYear()).toString()
      const folderPath = RNFS.ExternalStorageDirectoryPath + `/UMTEC/TravelCounting${year}-(office)/${year}/${month}/${year}-${parseInt(month).toString()}-${parseInt(day).toString()}/${userNum}`
      const path = RNFS.ExternalStorageDirectoryPath + `/UMTEC/TravelCounting${year}-(office)/${year}/${month}/${year}-${parseInt(month).toString()}-${parseInt(day).toString()}/${userNum}/${userNum}-${locations.toLowerCase()}-${startTime}-counting.csv`
      const rowString = `${type},${way},${Date().toLocaleString()},${userNum},${locations},${position},${col},${date},${startTimes},${endTimes}\n`
      RNFS.appendFile(path, rowString, 'utf8')
        .catch((err) => {
          RNFS.mkdir(folderPath)
          RNFS.writeFile(path, rowString, 'utf8')
            .catch((err) => {
              Alert.alert('發生錯誤', err.toString(), [
                {
                  text: '知道',
                  onPress: () => console.log('Cancel Pressed'),
                  style: 'cancel',
                },
              ]);
              setHumanA(1)
              setCompactCarA(1)
              setMotoCycleA(1)
              setTaxtA(1)
              setMiddleBusA(1)
              setHugeBusA(1)
              setTourBusA(1)
              setTruckA(1)
              setHugeTruckA(1)
              setOtherA(1)
              setResverA(1)
              setHumanB(1)
              setCompactCarB(1)
              setMotoCycleB(1)
              setTaxtB(1)
              setMiddleBusB(1)
              setHugeBusB(1)
              setTourBusB(1)
              setTruckB(1)
              setHugeTruckB(1)
              setOtherB(1)
              setResverB(1)
              setCompactCarC(1)
              setMotoCycleC(1)
              setTaxtC(1)
              setMiddleBusC(1)
              setHugeBusC(1)
              setTourBusC(1)
              setTruckC(1)
              setHugeTruckC(1)
              setOtherC(1)
              setResverC(1)
              setCompactCarD(1)
              setMotoCycleD(1)
              setTaxtD(1)
              setMiddleBusD(1)
              setHugeBusD(1)
              setTourBusD(1)
              setTruckD(1)
              setHugeTruckD(1)
              setOtherD(1)
              setResverD(1)
            })
        })
    }
  }

  const resetNextCount = () => {
    Alert.alert(
      "確認",
      '確認是否去到下一時段' + moment(startTimeD, "HHmm").utc("+0800").add(5, "minutes").format("HHmm") + "至" + moment(endTimeD, "HHmm").utc("+0800").add(5, "minutes").format("HHmm"),
      [
        {
          text: "否",
          style: "cancel"
        },
        {
          text: "是",
          onPress: () => {
            setHumanA(1)
            setCompactCarA(1)
            setMotoCycleA(1)
            setTaxtA(1)
            setMiddleBusA(1)
            setHugeBusA(1)
            setTourBusA(1)
            setTruckA(1)
            setHugeTruckA(1)
            setOtherA(1)
            setResverA(1)
            setHumanB(1)
            setCompactCarB(1)
            setMotoCycleB(1)
            setTaxtB(1)
            setMiddleBusB(1)
            setHugeBusB(1)
            setTourBusB(1)
            setTruckB(1)
            setHugeTruckB(1)
            setOtherB(1)
            setResverB(1)
            setCompactCarC(1)
            setMotoCycleC(1)
            setTaxtC(1)
            setMiddleBusC(1)
            setHugeBusC(1)
            setTourBusC(1)
            setTruckC(1)
            setHugeTruckC(1)
            setOtherC(1)
            setResverC(1)
            setCompactCarD(1)
            setMotoCycleD(1)
            setTaxtD(1)
            setMiddleBusD(1)
            setHugeBusD(1)
            setTourBusD(1)
            setTruckD(1)
            setHugeTruckD(1)
            setOtherD(1)
            setResverD(1)
            setStartTimeD(moment(startTimeD, "HHmmss").utc("+0800").add(5, "minutes").format("HHmmss"))
            setEndTimeD(moment(endTimeD, "HHmmss").utc("+0800").add(5, "minutes").format("HHmmss"))
          }
        }
      ]
    )
  }

  resetCount = () => {
    Alert.alert(
      "確認",
      "確認要重設以下車輛數目?",
      [
        {
          text: "否",
          style: "cancel"
        },
        {
          text: "是",
          onPress: () => {
            setYearD("")
            setMonthD("")
            setDayD("")
            setStartTimeD("")
            setEndTimeD("")
            setHumanA(1)
            setCompactCarA(1)
            setMotoCycleA(1)
            setTaxtA(1)
            setMiddleBusA(1)
            setHugeBusA(1)
            setTourBusA(1)
            setTruckA(1)
            setHugeTruckA(1)
            setOtherA(1)
            setResverA(1)
            setHumanB(1)
            setCompactCarB(1)
            setMotoCycleB(1)
            setTaxtB(1)
            setMiddleBusB(1)
            setHugeBusB(1)
            setTourBusB(1)
            setTruckB(1)
            setHugeTruckB(1)
            setOtherB(1)
            setResverB(1)
            setCompactCarC(1)
            setMotoCycleC(1)
            setTaxtC(1)
            setMiddleBusC(1)
            setHugeBusC(1)
            setTourBusC(1)
            setTruckC(1)
            setHugeTruckC(1)
            setOtherC(1)
            setResverC(1)
            setCompactCarD(1)
            setMotoCycleD(1)
            setTaxtD(1)
            setMiddleBusD(1)
            setHugeBusD(1)
            setTourBusD(1)
            setTruckD(1)
            setHugeTruckD(1)
            setOtherD(1)
            setResverD(1)
          }
        }
      ]
    )
  }

  resetBlueToothList = () => {
    setList([])
  }

  // getGeoLocation = () => {
  //   Geolocation.getCurrentPosition(
  //     (info) => {
  //       console.log('GG')
  //       setLatitude(info.coords.latitude);
  //       setLongitude(info.coords.longitude);
  //     },
  //     (err) => console.log(err)),
  //     {
  //       maximumAge : 0,
  //     }    
  //   console.warn('Latitude: ' + latitude +' , ' + 'Longitude: ' + longitude)
  // }

  loginAndCreateFolder = async () => {
    setIsLogged(true)
    setStartTime(moment().format('MMMM-DD-YYYY-H-mm-ss'));

    // await requestAccessFineLocationPermission();
    await BluetoothSerial.requestEnable();

  }

  logInAlert = () => {
    if (userNum && locations) {
      Alert.alert(
        "登入",
        `確認以下信息\n 調查員:${userNum}\n 調查地點:${locations}`,
        [
          {
            text: "取消",
            onPress: () => console.log("Cancel Pressed"),
            style: "cancel"
          },
          { text: "確定", onPress: () => loginAndCreateFolder() }
        ]
      );
    }
    else {
      Alert.alert(
        "錯誤",
        `未填寫調查員資料`,
        [
          {
            text: "確定",
            onPress: () => console.log("Cancel Pressed"),
            style: "cancel"
          }
        ]
      );
    }
  }

  const getTotalCountA = () => {
    return compactCarA + motorCycleA + taxtA + middleBusA + hugeBusA + tourBusA + truckA + hugeTruckA + otherA - 9
  }

  const getTotalCountB = () => {
    return compactCarB + motorCycleB + taxtB + middleBusB + hugeBusB + tourBusB + truckB + hugeTruckB + otherB - 9
  }

  const getTotalCountC = () => {
    return compactCarC + motorCycleC + taxtC + middleBusC + hugeBusC + tourBusC + truckC + hugeTruckC + otherC - 9
  }

  const getTotalCountD = () => {
    return compactCarD + motorCycleD + taxtD + middleBusD + hugeBusD + tourBusD + truckD + hugeTruckD + otherD - 9
  }

  const getTotalTaxi = () => {
    return taxtA + taxtB + taxtC + taxtD - 4
  }

  const getTotalMiddleBus = () => {
    return middleBusA + middleBusB + middleBusC + middleBusD - 4
  }

  const getTotalOther = () => {
    return otherA + otherB + otherC + otherD - 4
  }

  const getTotalHugeBus = () => {
    return hugeBusA + hugeBusB + hugeBusC + hugeBusD - 4
  }

  const getTotalvehicle = () => {
    return compactCarA + compactCarB + compactCarC + compactCarD - 4
  }

  const getTotalMotoCycle = () => {
    return motorCycleA + motorCycleB + motorCycleC + motorCycleD - 4
  }

  const getTotaltruck = () => {
    return truckA + truckB + truckC + truckD - 4
  }

  const getTotalhugeTruck = () => {
    return hugeTruckA + hugeTruckB + hugeTruckC + hugeTruckD - 4
  }

  const getTotalTourBus = () => {
    return tourBusA + tourBusB + tourBusC + tourBusD - 4
  }

  const getEndTime = (startFromTime) => {
    const startFromTimes = moment(startFromTime, "HHmmss").utcOffset("+0800").format("HHmmss")
    const endFromTime = moment(startFromTimes, "HHmmss").utcOffset("+0800").add(4, 'minutes').add(59, "seconds").format("HHmmss")
    return endFromTime === "Invalid date" ? "error" : endFromTime;
  }

  useEffect(() => {
    console.log(checkStartTimeLength())
  },[startTimeD])

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {isLogged ?
        <View style={{ flex: 1 }}>
          <View style={styles.buttonContiner}>
            <TouchableOpacity
              style={{ alignItems: 'center', justifyContent: 'center', paddingHorizontal: windowWidth / 40 }}
              onPress={() => { ToastAndroid.show('如發現錯誤，請通知督導員以作記錄。', ToastAndroid.LONG) }}
            >
              <Text style={{ fontSize: windowHeight / 60, fontWeight: 'bold', paddingVertical: windowHeight / 200 }}>
                調查員：{userNum}
              </Text>
              <Text style={{ fontSize: windowHeight / 60, fontWeight: 'bold', paddingVertical: windowHeight / 200 }}>
                調查地址： {locations}
              </Text>
            </TouchableOpacity>

            <View style={{ alignItems: 'center', justifyContent: 'center', paddingHorizontal: windowWidth / 40 }}>
              <Text style={{ fontSize: windowHeight / 60, fontWeight: 'bold', paddingVertical: windowHeight / 100 }}>
                重設車輛數目
              </Text>

              <View style={{ paddingHorizontal: windowWidth / 20, justifyContent: 'center' }}>
                <TouchableOpacity
                  style={[styles.buttonStyles]}
                  onPress={() => { resetCount() }}
                >
                  <Text style={[styles.buttonTextStyle, { color: '#000000' }]}>
                    Reset
                  </Text>
                </TouchableOpacity>
              </View>
            </View>


            {/* <View style={{ alignItems: 'center', justifyContent: 'center', width: windowWidth / 10 }}>

              <View style={{ width: windowWidth / 10, paddingHorizontal: windowWidth / 200, justifyContent: 'center' }}>
                <TouchableOpacity
                  style={[styles.buttonStyles]}
                  onPress={() => { setPageType(3) }}
                >
                  <Text style={[styles.buttonTextStyle, { color: '#000000' }]}>
                    3
                  </Text>
                </TouchableOpacity>
              </View>
            </View> */}

            <View style={{ alignItems: 'center', justifyContent: 'center', width: windowWidth / 10 }}>

              <View style={{ paddingHorizontal: windowWidth / 200, width: windowWidth / 10, justifyContent: 'center' }}>
                <TouchableOpacity
                  style={[styles.buttonStyles]}
                  onPress={() => { setPageType(4) }}
                >
                  <Text style={[styles.buttonTextStyle, { color: '#000000' }]}>
                    4
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

          </View>

          <View style={{ borderBottomWidth: 1 }}>
          </View>

          {pageType === 3 ?
            <View style={{ flex: 1 }}>
              <View style={{ flex: 1, borderBottomWidth: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  {userNum && locations ?
                    <View style={{ flex: 0.96, alignItems: 'center', padding: windowHeight / 100, flexDirection: 'row' }}>
                      <Text>
                        方向:
                      </Text>
                      <View style={{ flex: 0.4 }}>
                        <Picker selectedValue={typeA} onValueChange={(value, i) => setTypeA(value)}>
                          <Picker.Item label="前" value="front" />
                          <Picker.Item label="左" value="left" />
                          <Picker.Item label="右" value="right" />
                          <Picker.Item label="迴轉" value="uturn" />
                          <Picker.Item label="修正1" value="revise1" />
                          <Picker.Item label="修正2" value="revise2" />
                          <Picker.Item label="修正3" value="revise3" />
                          <Picker.Item label="修正4" value="revise4" />
                        </Picker>
                      </View>
                      {/* <TextInput
                        style={{ fontWeight: 'bold', fontSize: windowHeight / 70, width: windowWidth / 8, height: windowHeight / 24 }}
                        placeholder="方向"
                        onChangeText={prop => { setTypeA(prop) }}
                        value={typeA}
                      /> */}
                      <Text>
                        地點:
                      </Text>
                      <TextInput
                        style={{ fontWeight: 'bold', fontSize: windowHeight / 70, width: windowWidth / 8, height: windowHeight / 24 }}
                        placeholder="地點"
                        onChangeText={prop => { setPositionA(prop) }}
                        value={positionA}
                      />
                      <Text style={{ fontSize: windowHeight / 50, paddingHorizontal: windowWidth / 20 }}>
                        {getTotalCountA()}
                      </Text>
                    </View>

                    :
                    null
                  }
                  {
                    typeA && positionA ?
                      <TouchableOpacity
                        style={[styles.buttonStylesList]}
                        onPress={() => {
                          setOtherA(otherA + 1);
                          CountFunc('other', typeA, positionA, "aCol")
                        }}
                      >
                        <Text style={styles.listFontStyle}>
                          其他機動車
                        </Text>
                      </TouchableOpacity>
                      :
                      null
                  }

                </View>

                <View style={{ flexDirection: 'row', flex: 1 }}>

                  {typeA && positionA ?
                    <View style={{ flex: 1, borderBottomWidth: 1 }}>
                      <View style={styles.listStyle}>
                        <TouchableOpacity
                          style={[styles.buttonStylesListVertical]}
                          onPress={() => {
                            setMiddleBusA(middleBusA + 1);
                            CountFunc('middleBus', typeA, positionA, "aCol")
                          }}
                        >
                          <Text style={styles.listFontStyle}>
                            中型巴士
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.buttonStylesListVertical}
                          onPress={() => {
                            setTourBusA(tourBusA + 1);
                            CountFunc('tourBus', typeA, positionA, "aCol")
                          }}
                        >
                          <Text style={styles.listFontStyle}>
                            旅遊巴
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.buttonStylesListVertical}
                          onPress={() => {
                            setTruckA(truckA + 1);
                            CountFunc('truck', typeA, positionA, "aCol")
                          }}
                        >
                          <Text style={styles.listFontStyle}>
                            小型貨車
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.buttonStylesListVertical}
                          onPress={() => {
                            setCompactCarA(compactCarA + 1);
                            CountFunc('compactCar', typeA, positionA, "aCol")
                          }}
                        >
                          <Text style={styles.listFontStyle}>
                            私家車
                          </Text>
                        </TouchableOpacity>
                      </View>

                      <View style={[styles.listStyle]}>
                        <TouchableOpacity
                          style={[styles.buttonStylesListVertical]}
                          onPress={() => {
                            setHugeBusA(hugeBusA + 1);
                            CountFunc('hugeBus', typeA, positionA, "aCol")
                          }}
                        >
                          <Text style={styles.listFontStyle}>
                            大型巴士
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.buttonStylesListVertical}
                          onPress={() => {
                            setTaxtA(taxtA + 1);
                            CountFunc('taxt', typeA, positionA, "aCol")
                          }}
                        >
                          <Text style={styles.listFontStyle}>
                            的士
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.buttonStylesListVertical}
                          onPress={() => {
                            setHugeTruckA(hugeTruckA + 1);
                            CountFunc('hugeTruck', typeA, positionA, "aCol")
                          }}
                        >
                          <Text style={styles.listFontStyle}>
                            大型貨車
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.buttonStylesListVertical}
                          onPress={() => {
                            setMotoCycleA(motorCycleA + 1);
                            CountFunc('motorCycle', typeA, positionA, "aCol")
                          }}
                        >
                          <Text style={styles.listFontStyle}>
                            電單車
                          </Text>
                        </TouchableOpacity>
                        {/* <Text style={styles.listFontStyle}>
                          {tourBusA - 1}
                        </Text> */}
                      </View>
                    </View>
                    :
                    <View style={{ flex: 1, borderRightWidth: 1, alignItems: 'center', justifyContent: 'center' }}>
                      <Text style={{ fontSize: windowWidth / 23 }}>
                        請於上方輸入方向及地點
                      </Text>

                    </View>

                  }

                </View>
              </View>


              <View style={{ flex: 1, borderBottomWidth: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  {userNum && locations ?
                    <View style={{ flex: 0.96, alignItems: 'center', padding: windowHeight / 100, flexDirection: 'row' }}>
                      <Text>
                        方向:
                      </Text>
                      <View style={{ flex: 0.4 }}>
                        <Picker selectedValue={typeB} onValueChange={(value, i) => setTypeB(value)}>
                          <Picker.Item label="前" value="front" />
                          <Picker.Item label="左" value="left" />
                          <Picker.Item label="右" value="right" />
                          <Picker.Item label="迴轉" value="uturn" />
                          <Picker.Item label="其他" value="other" />
                          <Picker.Item label="修正1" value="revise1" />
                          <Picker.Item label="修正2" value="revise2" />
                          <Picker.Item label="修正3" value="revise3" />
                          <Picker.Item label="修正4" value="revise4" />
                        </Picker>
                      </View>
                      {/* <TextInput
                        style={{ fontWeight: 'bold', fontSize: windowHeight / 70, width: windowWidth / 8, height: windowHeight / 24 }}
                        placeholder="方向"
                        onChangeText={prop => { setTypeB(prop) }}
                        value={typeB}
                      /> */}
                      <Text>
                        地點:
                      </Text>
                      <TextInput
                        style={{ fontWeight: 'bold', fontSize: windowHeight / 70, width: windowWidth / 8, height: windowHeight / 24 }}
                        placeholder="地點"
                        onChangeText={prop => { setPositionB(prop) }}
                        value={positionB}
                      />
                      <Text style={{ fontSize: windowHeight / 50, paddingHorizontal: windowWidth / 20 }}>
                        {getTotalCountB()}
                      </Text>

                    </View>

                    :
                    null
                  }
                  {
                    typeB && positionB ?
                      <TouchableOpacity
                        style={[styles.buttonStylesList2]}
                        onPress={() => {
                          setOtherB(otherB + 1);
                          CountFunc('other', typeB, positionB, "bCol")
                        }}
                      >
                        <Text style={styles.listFontStyle}>
                          其他機動車
                        </Text>
                      </TouchableOpacity>
                      :
                      null
                  }

                </View>

                <View style={{ flexDirection: 'row', flex: 1 }}>

                  {typeB && positionB ?
                    <View style={{ flex: 1, borderBottomWidth: 1 }}>
                      <View style={styles.listStyle}>
                        <TouchableOpacity
                          style={[styles.buttonStylesListVertical2]}
                          onPress={() => {
                            setMiddleBusB(middleBusB + 1);
                            CountFunc('middleBus', typeB, positionB, "bCol")
                          }}
                        >
                          <Text style={styles.listFontStyle}>
                            中型巴士
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.buttonStylesListVertical2}
                          onPress={() => {
                            setTourBusB(tourBusB + 1);
                            CountFunc('tourBus', typeB, positionB, "bCol")
                          }}
                        >
                          <Text style={styles.listFontStyle}>
                            旅遊巴
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.buttonStylesListVertical2}
                          onPress={() => {
                            setTruckB(truckB + 1);
                            CountFunc('truck', typeB, positionB, "bCol")
                          }}
                        >
                          <Text style={styles.listFontStyle}>
                            小型貨車
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.buttonStylesListVertical2}
                          onPress={() => {
                            setCompactCarB(compactCarB + 1);
                            CountFunc('compactCar', typeB, positionB, "bCol")
                          }}
                        >
                          <Text style={styles.listFontStyle}>
                            私家車
                          </Text>
                        </TouchableOpacity>
                      </View>

                      <View style={[styles.listStyle]}>
                        <TouchableOpacity
                          style={[styles.buttonStylesListVertical2]}
                          onPress={() => {
                            setHugeBusB(hugeBusB + 1);
                            CountFunc('hugeBus', typeB, positionB, "bCol")
                          }}
                        >
                          <Text style={styles.listFontStyle}>
                            大型巴士
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.buttonStylesListVertical2}
                          onPress={() => {
                            setTaxtB(taxtB + 1);
                            CountFunc('taxt', typeB, positionB, "bCol")
                          }}
                        >
                          <Text style={styles.listFontStyle}>
                            的士
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.buttonStylesListVertical2}
                          onPress={() => {
                            setHugeTruckB(hugeTruckB + 1);
                            CountFunc('hugeTruck', typeB, positionB, "bCol")
                          }}
                        >
                          <Text style={styles.listFontStyle}>
                            大型貨車
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.buttonStylesListVertical2}
                          onPress={() => {
                            setMotoCycleB(motorCycleB + 1);
                            CountFunc('motorCycle', typeB, positionB, "bCol")
                          }}
                        >
                          <Text style={styles.listFontStyle}>
                            電單車
                          </Text>
                        </TouchableOpacity>
                        {/* <Text style={styles.listFontStyle}>
                          {tourBusA - 1}
                        </Text> */}
                      </View>
                    </View>
                    :
                    <View style={{ flex: 1, borderRightWidth: 1, alignItems: 'center', justifyContent: 'center' }}>
                      <Text style={{ fontSize: windowWidth / 23 }}>
                        請於上方輸入方向及地點
                      </Text>
                    </View>
                  }

                </View>
              </View>

              <View style={{ flex: 1, borderBottomWidth: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  {userNum && locations ?
                    <View style={{ flex: 0.96, alignItems: 'center', padding: windowHeight / 100, flexDirection: 'row' }}>
                      <Text>
                        方向:
                      </Text>
                      <View style={{ flex: 0.4 }}>
                        <Picker selectedValue={typeC} onValueChange={(value, i) => setTypeC(value)}>
                          <Picker.Item label="前" value="front" />
                          <Picker.Item label="左" value="left" />
                          <Picker.Item label="右" value="right" />
                          <Picker.Item label="迴轉" value="uturn" />
                          <Picker.Item label="其他" value="other" />
                          <Picker.Item label="修正1" value="revise1" />
                          <Picker.Item label="修正2" value="revise2" />
                          <Picker.Item label="修正3" value="revise3" />
                          <Picker.Item label="修正4" value="revise4" />
                        </Picker>
                      </View>
                      <Text>
                        地點:
                      </Text>
                      <TextInput
                        style={{ fontWeight: 'bold', fontSize: windowHeight / 70, width: windowWidth / 8, height: windowHeight / 24 }}
                        placeholder="地點"
                        onChangeText={prop => { setPositionC(prop) }}
                        value={positionC}
                      />
                      <Text style={{ fontSize: windowHeight / 50, paddingHorizontal: windowWidth / 20 }}>
                        {getTotalCountC()}
                      </Text>
                    </View>

                    :
                    null
                  }
                  {
                    typeC && positionC ?
                      <TouchableOpacity
                        style={[styles.buttonStylesList3]}
                        onPress={() => {
                          setOtherC(otherC + 1);
                          CountFunc('other', typeC, positionC, "CCol")
                        }}
                      >
                        <Text style={styles.listFontStyle}>
                          其他機動車
                        </Text>
                      </TouchableOpacity>
                      :
                      null
                  }

                </View>

                <View style={{ flexDirection: 'row', flex: 1 }}>

                  {typeC && positionC ?
                    <View style={{ flex: 1, borderBottomWidth: 1 }}>
                      <View style={styles.listStyle}>
                        <TouchableOpacity
                          style={[styles.buttonStylesListVertical3]}
                          onPress={() => {
                            setMiddleBusC(middleBusC + 1);
                            CountFunc('middleBus', typeC, positionC, "CCol")
                          }}
                        >
                          <Text style={styles.listFontStyle}>
                            中型巴士
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.buttonStylesListVertical3}
                          onPress={() => {
                            setTourBusC(tourBusC + 1);
                            CountFunc('tourBus', typeC, positionC, "CCol")
                          }}
                        >
                          <Text style={styles.listFontStyle}>
                            旅遊巴
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.buttonStylesListVertical3}
                          onPress={() => {
                            setTruckC(truckC + 1);
                            CountFunc('truck', typeC, positionC, "CCol")
                          }}
                        >
                          <Text style={styles.listFontStyle}>
                            小型貨車
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.buttonStylesListVertical3}
                          onPress={() => {
                            setCompactCarC(compactCarC + 1);
                            CountFunc('compactCar', typeC, positionC, "CCol")
                          }}
                        >
                          <Text style={styles.listFontStyle}>
                            私家車
                          </Text>
                        </TouchableOpacity>
                      </View>

                      <View style={[styles.listStyle]}>
                        <TouchableOpacity
                          style={[styles.buttonStylesListVertical3]}
                          onPress={() => {
                            setHugeBusC(hugeBusC + 1);
                            CountFunc('hugeBus', typeC, positionC, "CCol")
                          }}
                        >
                          <Text style={styles.listFontStyle}>
                            大型巴士
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.buttonStylesListVertical3}
                          onPress={() => {
                            setTaxtC(taxtC + 1);
                            CountFunc('taxt', typeC, positionC, "CCol")
                          }}
                        >
                          <Text style={styles.listFontStyle}>
                            的士
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.buttonStylesListVertical3}
                          onPress={() => {
                            setHugeTruckC(hugeTruckC + 1);
                            CountFunc('hugeTruck', typeC, positionC, "CCol")
                          }}
                        >
                          <Text style={styles.listFontStyle}>
                            大型貨車
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.buttonStylesListVertical3}
                          onPress={() => {
                            setMotoCycleC(motorCycleC + 1);
                            CountFunc('motorCycle', typeC, positionC, "CCol")
                          }}
                        >
                          <Text style={styles.listFontStyle}>
                            電單車
                          </Text>
                        </TouchableOpacity>
                        {/* <Text style={styles.listFontStyle}>
                          {tourBusA - 1}
                        </Text> */}
                      </View>
                    </View>
                    :
                    <View style={{ flex: 1, borderRightWidth: 1, alignItems: 'center', justifyContent: 'center' }}>
                      <Text style={{ fontSize: windowWidth / 23 }}>
                        請於上方輸入方向及地點
                      </Text>
                    </View>
                  }

                </View>
              </View>
            </View>
            :
            //4格樣式
            <View style={{ flex: 1 }}>
              <View style={{ flex: 1, borderBottomWidth: 1 }}>

                <View style={{ flexDirection: 'row', justifyContent: 'space-evenly' }}>
                  <View style={{ flexDirection: 'row' }}>
                    <Text style={{ fontSize: windowHeight / 25 }}>
                      旅遊巴:
                    </Text>

                    <Text style={{ fontSize: windowHeight / 25 }}>
                      {getTotalTourBus()}
                    </Text>
                  </View>
                </View>

                <View style={{ flexDirection: 'row', justifyContent: 'space-evenly' }}>
                  <View style={{ flexDirection: 'row' }}>
                    <Text style={{ fontSize: windowHeight / 25 }}>
                      的士:
                    </Text>

                    <Text style={{ fontSize: windowHeight / 25 }}>
                      {getTotalTaxi()}
                    </Text>
                  </View>

                  <View style={{ flexDirection: 'row' }}>
                    <Text style={{ fontSize: windowHeight / 25 }}>
                      其他:
                    </Text>
                    <Text style={{ fontSize: windowHeight / 25 }}>
                      {getTotalOther()}
                    </Text>
                  </View>
                </View>

                <View style={{ flexDirection: 'row', justifyContent: 'space-evenly' }}>
                  <View style={{ flexDirection: 'row' }}>
                    <Text style={{ fontSize: windowHeight / 25 }}>
                      小型貨車
                    </Text>

                    <Text style={{ fontSize: windowHeight / 25 }}>
                      {getTotaltruck()}
                    </Text>
                  </View>

                  <View style={{ flexDirection: 'row' }}>
                    <Text style={{ fontSize: windowHeight / 25 }}>
                      大型貨車:
                    </Text>
                    <Text style={{ fontSize: windowHeight / 25 }}>
                      {getTotalhugeTruck()}
                    </Text>
                  </View>
                </View>

                <View style={{ flexDirection: 'row', justifyContent: 'space-evenly' }}>
                  <View style={{ flexDirection: 'row' }}>
                    <Text style={{ fontSize: windowHeight / 25 }}>
                      中型巴士:
                    </Text>

                    <Text style={{ fontSize: windowHeight / 25 }}>
                      {getTotalMiddleBus()}
                    </Text>
                  </View>

                  <View style={{ flexDirection: 'row' }}>
                    <Text style={{ fontSize: windowHeight / 25 }}>
                      大型巴士:
                    </Text>
                    <Text style={{ fontSize: windowHeight / 25 }}>
                      {getTotalHugeBus()}
                    </Text>
                  </View>
                </View>

                <View style={{ flexDirection: 'row', justifyContent: 'space-evenly' }}>
                  <View style={{ flexDirection: 'row' }}>
                    <Text style={{ fontSize: windowHeight / 25 }}>
                      私家車:
                    </Text>

                    <Text style={{ fontSize: windowHeight / 25 }}>
                      {getTotalvehicle()}
                    </Text>
                  </View>

                  <View style={{ flexDirection: 'row' }}>
                    <Text style={{ fontSize: windowHeight / 25 }}>
                      電單車:
                    </Text>
                    <Text style={{ fontSize: windowHeight / 25 }}>
                      {getTotalMotoCycle()}
                    </Text>
                  </View>

                </View>
                <View style={{ flex: 1, justifyContent: 'center' }}>
                  <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
                    <View style={{ width: windowWidth / 7 }}>
                      <TextInput
                        style={{ fontSize: windowHeight / 50, height: windowHeight / 30 }}
                        onChangeText={prop => { setYearD(prop) }}
                        keyboardType='numeric'
                        value={yearD}
                        maxLength={4}
                      >
                      </TextInput>
                    </View>
                    <Text>年</Text>
                    <View style={{ width: windowWidth / 7 }}>
                      <TextInput
                        style={{ fontSize: windowHeight / 50, height: windowHeight / 30 }}
                        onChangeText={prop => { setMonthD(prop) }}
                        keyboardType='numeric'
                        value={monthD}
                        maxLength={2}
                      >
                      </TextInput>
                    </View>
                    <Text>月</Text>
                    <View style={{ width: windowWidth / 7 }}>
                      <TextInput
                        style={{ fontSize: windowHeight / 50, height: windowHeight / 30 }}
                        onChangeText={prop => { setDayD(prop) }}
                        keyboardType='numeric'
                        value={dayD}
                        maxLength={2}
                      >
                      </TextInput>
                    </View>
                    <Text>日</Text>
                  </View>
                  <View style={{ flex: 1, flexDirection: 'row', justifyContent: "center", alignItems: 'center' }}>
                    <Text>
                      時段：
                    </Text>
                    <View style={{ width: windowWidth / 7 }}>
                      <TextInput
                        value={startTimeD}
                        maxLength={6}
                        keyboardType='numeric'
                        style={{ fontSize: windowHeight / 50, height: windowHeight / 30 }}
                        onChangeText={prop => { setStartTimeD(prop), setEndTimeD(getEndTime(prop)) }}
                      >
                      </TextInput>
                    </View>
                    <Text>至</Text>
                    <View style={{ width: windowWidth / 7 }}>
                      <TextInput
                        keyboardType='numeric'
                        maxLength={6}
                        value={endTimeD}
                        style={{ fontSize: windowHeight / 50, height: windowHeight / 30 }}
                        onChangeText={prop => { setEndTimeD(prop) }}
                      >
                      </TextInput>
                    </View>
                    <View>
                      {
                        endTimeD && startTimeD && startTimeD.length === 6 ?
                          <Button onPress={() => (
                            resetNextCount()
                          )}>
                            <Text>下一時段(+5分鐘)</Text>
                          </Button>
                          :
                          null
                      }

                    </View>
                  </View>
                </View>
              </View>

              <View style={{ flex: 1.3 }}>
                <View style={{ flexDirection: 'row' }}>
                  {userNum && locations ?
                    <View style={{ flex: 1, borderRightWidth: 1, alignItems: 'center', padding: windowHeight / 100, flexDirection: 'row', justifyContent: 'space-between' }}>
                      <Text>
                        方向:
                      </Text>
                      <View style={{ flex: 1 }}>
                        <Picker selectedValue={typeC} onValueChange={(value, i) => setTypeC(value)}>
                          <Picker.Item label="前" value="front" />
                          <Picker.Item label="左" value="left" />
                          <Picker.Item label="右" value="right" />
                          <Picker.Item label="迴轉" value="uturn" />
                          <Picker.Item label="其他" value="other" />
                          <Picker.Item label="修正1" value="revise1" />
                          <Picker.Item label="修正2" value="revise2" />
                          <Picker.Item label="修正3" value="revise3" />
                          <Picker.Item label="修正4" value="revise4" />
                        </Picker>
                      </View>
                      <Text>
                        地點:
                      </Text>
                      <TextInput
                        style={{ fontWeight: 'bold', fontSize: windowHeight / 70, width: windowWidth / 8, height: windowHeight / 24 }}
                        placeholder="地點"
                        onChangeText={prop => { setPositionC(prop) }}
                        value={positionC}
                      />
                    </View>
                    :
                    null
                  }
                  {userNum && locations ?
                    <View style={{ flex: 1, borderRightWidth: 1, alignItems: 'center', padding: windowHeight / 100, flexDirection: 'row', justifyContent: 'space-around' }}>
                      <Text>
                        方向:
                      </Text>
                      <View style={{ flex: 1 }}>
                        <Picker selectedValue={typeD} onValueChange={(value, i) => setTypeD(value)}>
                          <Picker.Item label="前" value="front" />
                          <Picker.Item label="左" value="left" />
                          <Picker.Item label="右" value="right" />
                          <Picker.Item label="迴轉" value="uturn" />
                          <Picker.Item label="其他" value="other" />
                          <Picker.Item label="修正1" value="revise1" />
                          <Picker.Item label="修正2" value="revise2" />
                          <Picker.Item label="修正3" value="revise3" />
                          <Picker.Item label="修正4" value="revise4" />
                        </Picker>
                      </View>
                      <Text>
                        地點:
                      </Text>
                      <TextInput
                        style={{ fontWeight: 'bold', fontSize: windowHeight / 70, width: windowWidth / 6.5, height: windowHeight / 24 }}
                        placeholder="請輸入地點"
                        onChangeText={prop => setPositionD(prop)}
                        value={positionD}
                      />
                    </View>
                    :
                    null
                  }
                </View>

                <View style={{ flexDirection: 'row', flex: 0.9 }}>

                  {typeC && positionC ?
                    <View style={{ flex: 1, borderRightWidth: 1, justifyContent: 'flex-end', paddingVertical: windowHeight / 200 }}>
                      {/* <View style={{ flex: 1, flexDirection: 'row', justifyContent: "space-around" }}>
                        <View style={{ width: windowWidth / 10 }}>
                          <TextInput
                            style={{ fontSize: windowHeight / 70, height: windowHeight / 40 }}
                            onChangeText={prop => { setYearC(prop) }}
                          >
                          </TextInput>
                        </View>
                        <Text>年</Text>
                        <View style={{ width: windowWidth / 10 }}>
                          <TextInput
                            style={{ fontSize: windowHeight / 70, height: windowHeight / 40 }}
                            onChangeText={prop => { setMonthC(prop) }}
                          >
                          </TextInput>
                        </View>
                        <Text>月</Text>
                        <View style={{ width: windowWidth / 10 }}>
                          <TextInput
                            style={{ fontSize: windowHeight / 70, height: windowHeight / 40 }}
                            onChangeText={prop => { setDayC(prop) }}
                          >
                          </TextInput>
                        </View>
                        <Text>日</Text>
                      </View>
                      <View style={{ flex: 3, flexDirection: 'row', justifyContent: "space-around" }}>
                        <Text>
                          時段：
                        </Text>
                        <View style={{ width: windowWidth / 10 }}>
                          <TextInput
                            style={{ fontSize: windowHeight / 70, height: windowHeight / 40 }}
                            onChangeText={prop => { setStartTimeC(prop) }}
                          >
                          </TextInput>
                        </View>
                        <Text>-</Text>
                        <View style={{ width: windowWidth / 10 }}>
                          <TextInput
                            style={{ fontSize: windowHeight / 70, height: windowHeight / 40 }}
                            onChangeText={prop => { setEndTimeC(prop) }}
                          >
                          </TextInput>
                        </View>
                      </View> */}


                      {
                        yearD && monthD && dayD && checkStartTimeLength() && endTimeD && endTimeD != "error" ?
                          <View>
                            <View style={styles.listStyle}>
                              <TouchableOpacity
                                style={styles.buttonStylesList3}
                                onPress={() => {
                                  setOtherC(otherC + 1);
                                  CountFunc('other', typeC, positionC, "CCol", (yearD + "-" + monthD + "-" + dayD), startTimeD, endTimeD)
                                }}
                              >
                                <Text style={styles.listFontStyle}>
                                  其他
                                </Text>
                              </TouchableOpacity>

                            </View>

                            <View style={styles.listStyle}>
                              <TouchableOpacity
                                style={styles.buttonStylesList3}
                                onPress={() => {
                                  setTaxtC(taxtC + 1);
                                  CountFunc('taxt', typeC, positionC, "CCol", (yearD + "-" + monthD + "-" + dayD), startTimeD, endTimeD)
                                }}
                              >
                                <Text style={styles.listFontStyle}>
                                  的士
                                </Text>
                              </TouchableOpacity>
                              <TouchableOpacity
                                style={styles.buttonStylesList3}
                                onPress={() => {
                                  setTourBusC(tourBusC + 1);
                                  CountFunc('tourBus', typeC, positionC, "CCol", (yearD + "-" + monthD + "-" + dayD), startTimeD, endTimeD)
                                }}
                              >
                                <Text style={styles.listFontStyle}>
                                  旅遊巴
                                </Text>
                              </TouchableOpacity>
                            </View>

                            <View style={styles.listStyle}>
                              <TouchableOpacity
                                style={styles.buttonStylesList3}
                                onPress={() => {
                                  setTruckC(truckC + 1);
                                  CountFunc('truck', typeC, positionC, "CCol", (yearD + "-" + monthD + "-" + dayD), startTimeD, endTimeD)
                                }}
                              >
                                <Text style={styles.listFontStyle}>
                                  小型貨車
                                </Text>
                              </TouchableOpacity>
                              <TouchableOpacity
                                style={styles.buttonStylesList3}
                                onPress={() => {
                                  setHugeTruckC(hugeTruckC + 1);
                                  CountFunc('hugeTruck', typeC, positionC, "CCol", (yearD + "-" + monthD + "-" + dayD), startTimeD, endTimeD)
                                }}
                              >
                                <Text style={styles.listFontStyle}>
                                  大型貨車
                                </Text>
                              </TouchableOpacity>
                            </View>

                            <View style={styles.listStyle}>
                              <TouchableOpacity
                                style={styles.buttonStylesList3}
                                onPress={() => {
                                  setMiddleBusC(middleBusC + 1);
                                  CountFunc('middleBus', typeC, positionC, "CCol", (yearD + "-" + monthD + "-" + dayD), startTimeD, endTimeD)
                                }}
                              >
                                <Text style={styles.listFontStyle}>
                                  中型巴士
                                </Text>
                              </TouchableOpacity>

                              <TouchableOpacity
                                style={styles.buttonStylesList3}
                                onPress={() => {
                                  setHugeBusC(hugeBusC + 1);
                                  CountFunc('hugeBus', typeC, positionC, "CCol", (yearD + "-" + monthD + "-" + dayD), startTimeD, endTimeD)
                                }}
                              >
                                <Text style={styles.listFontStyle}>
                                  大型巴士
                                </Text>
                              </TouchableOpacity>
                            </View>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: windowHeight / 100 }}>
                              <View style={{ alignItems: 'center' }}>
                                <TouchableOpacity
                                  style={styles.buttonStylesListUnder3}
                                  onPress={() => {
                                    setCompactCarC(compactCarC + 1);
                                    CountFunc('CompactCar', typeC, positionC, "CCol", (yearD + "-" + monthD + "-" + dayD), startTimeD, endTimeD);
                                  }}>
                                  <Text style={styles.listFontStyle}>
                                    私家車
                                  </Text>
                                </TouchableOpacity>
                              </View>
                              <View style={{ alignItems: 'center' }}>
                                <TouchableOpacity
                                  style={styles.buttonStylesListUnder3}
                                  onPress={() => {
                                    setMotoCycleC(motorCycleC + 1);
                                    CountFunc('MotorCycle/bicycle', typeC, positionC, "CCol", (yearD + "-" + monthD + "-" + dayD), startTimeD, endTimeD);
                                  }}>
                                  <Text style={styles.listFontStyle}>
                                    電單車
                                  </Text>
                                </TouchableOpacity>
                              </View>
                            </View>
                          </View>
                          :
                          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                            <Text style={{ fontSize: windowWidth / 23 }}>
                              請於上方輸影片日期及時段，時間請輸入hhmmss格式
                            </Text>
                          </View>

                      }

                    </View>
                    :
                    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                      <Text style={{ fontSize: windowWidth / 23 }}>
                        請於上方輸入方向及地點
                      </Text>
                    </View>
                  }

                  {typeD && positionD ?
                    <View style={{ flex: 1, borderRightWidth: 1, justifyContent: 'flex-end', paddingVertical: windowHeight / 200 }}>
                      {/* <View style={{ flex: 1, flexDirection: 'row', justifyContent: "space-around" }}>
                        <View style={{ width: windowWidth / 10 }}>
                          <TextInput
                            style={{ fontSize: windowHeight / 70, height: windowHeight / 40 }}
                            onChangeText={prop => { setYearD(prop) }}
                          >
                          </TextInput>
                        </View>
                        <Text>年</Text>
                        <View style={{ width: windowWidth / 10 }}>
                          <TextInput
                            style={{ fontSize: windowHeight / 70, height: windowHeight / 40 }}
                            onChangeText={prop => { setMonthD(prop) }}
                          >
                          </TextInput>
                        </View>
                        <Text>月</Text>
                        <View style={{ width: windowWidth / 10 }}>
                          <TextInput
                            style={{ fontSize: windowHeight / 70, height: windowHeight / 40 }}
                            onChangeText={prop => { setDayD(prop) }}
                          >
                          </TextInput>
                        </View>
                        <Text>日</Text>
                      </View> */}
                      {/* <View style={{ flex: 3, flexDirection: 'row', justifyContent: "space-around" }}>
                        <Text>
                          時段：
                        </Text>
                        <View style={{ width: windowWidth / 10 }}>
                          <TextInput
                            style={{ fontSize: windowHeight / 70, height: windowHeight / 40 }}
                            onChangeText={prop => { setStartTimeD(prop) }}
                          >
                          </TextInput>
                        </View>
                        <Text>-</Text>
                        <View style={{ width: windowWidth / 10 }}>
                          <TextInput
                            style={{ fontSize: windowHeight / 70, height: windowHeight / 40 }}
                            onChangeText={prop => { setEndTimeD(prop) }}
                          >
                          </TextInput>
                        </View>
                      </View> */}
                      {
                        yearD && monthD && dayD && checkStartTimeLength() && startTimeD && endTimeD ?

                          <View>
                            <View style={styles.listStyle}>
                              <TouchableOpacity
                                style={styles.buttonStylesList4}
                                onPress={() => {
                                  setOtherD(otherD + 1);
                                  CountFunc('other', typeD, positionD, "CCol", (yearD + "-" + monthD + "-" + dayD), startTimeD, endTimeD)
                                }}
                              >
                                <Text style={styles.listFontStyle}>
                                  其他
                                </Text>
                              </TouchableOpacity>

                            </View>

                            <View style={styles.listStyle}>
                              <TouchableOpacity
                                style={styles.buttonStylesList4}
                                onPress={() => {
                                  setTaxtD(taxtD + 1);
                                  CountFunc('taxt', typeD, positionD, "DCol", (yearD + "-" + monthD + "-" + dayD), startTimeD, endTimeD)
                                }}
                              >
                                <Text style={styles.listFontStyle}>
                                  的士
                                </Text>
                              </TouchableOpacity>
                              <TouchableOpacity
                                style={styles.buttonStylesList4}
                                onPress={() => {
                                  setTourBusD(tourBusD + 1);
                                  CountFunc('tourBus', typeD, positionD, "DCol", (yearD + "-" + monthD + "-" + dayD), startTimeD, endTimeD)
                                }}
                              >
                                <Text style={styles.listFontStyle}>
                                  旅遊巴
                                </Text>
                              </TouchableOpacity>
                            </View>

                            <View style={styles.listStyle}>
                              <TouchableOpacity
                                style={styles.buttonStylesList4}
                                onPress={() => {
                                  setTruckD(truckD + 1);
                                  CountFunc('truck', typeD, positionD, "DCol", (yearD + "-" + monthD + "-" + dayD), startTimeD, endTimeD)
                                }}
                              >
                                <Text style={styles.listFontStyle}>
                                  小型貨車
                                </Text>
                              </TouchableOpacity>
                              <TouchableOpacity
                                style={styles.buttonStylesList4}
                                onPress={() => {
                                  setHugeTruckD(hugeTruckD + 1);
                                  CountFunc('hugeTruck', typeD, positionD, "DCol", (yearD + "-" + monthD + "-" + dayD), startTimeD, endTimeD)
                                }}
                              >
                                <Text style={styles.listFontStyle}>
                                  大型貨車
                                </Text>
                              </TouchableOpacity>
                            </View>

                            <View style={styles.listStyle}>
                              <TouchableOpacity
                                style={styles.buttonStylesList4}
                                onPress={() => {
                                  setMiddleBusD(middleBusD + 1);
                                  CountFunc('middleBus', typeD, positionD, "DCol", (yearD + "-" + monthD + "-" + dayD), startTimeD, endTimeD)
                                }}
                              >
                                <Text style={styles.listFontStyle}>
                                  中型巴士
                                </Text>
                              </TouchableOpacity>

                              <TouchableOpacity
                                style={styles.buttonStylesList4}
                                onPress={() => {
                                  setHugeBusD(hugeBusD + 1);
                                  CountFunc('hugeBus', typeD, positionD, "DCol", (yearD + "-" + monthD + "-" + dayD), startTimeD, endTimeD)
                                }}
                              >
                                <Text style={styles.listFontStyle}>
                                  大型巴士
                                </Text>
                              </TouchableOpacity>
                            </View>

                            <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: windowHeight / 100 }}>
                              <View style={{ alignItems: 'center' }}>
                                <TouchableOpacity
                                  style={styles.buttonStylesListUnder4}
                                  onPress={() => {
                                    setCompactCarD(compactCarD + 1);
                                    CountFunc('CompactCar', typeD, positionD, "DCol", (yearD + "-" + monthD + "-" + dayD), startTimeD, endTimeD);
                                  }}>
                                  <Text style={styles.listFontStyle}>
                                    私家車
                                  </Text>
                                </TouchableOpacity>
                              </View>
                              <View style={{ alignItems: 'center' }}>
                                <TouchableOpacity
                                  style={styles.buttonStylesListUnder4}
                                  onPress={() => {
                                    setMotoCycleD(motorCycleD + 1);
                                    CountFunc('MotorCycle/bicycle', typeD, positionD, "DCol", (yearD + "-" + monthD + "-" + dayD), startTimeD, endTimeD);
                                  }}>
                                  <Text style={styles.listFontStyle}>
                                    電單車
                                  </Text>
                                </TouchableOpacity>
                              </View>
                            </View>
                          </View>

                          :
                          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                            <Text style={{ fontSize: windowWidth / 23 }}>
                              請於上方輸影片日期及時段，時間請輸入hhmmss格式
                            </Text>
                          </View>
                      }

                    </View>
                    :
                    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                      <Text style={{ fontSize: windowWidth / 23 }}>
                        請於上方輸入方向及地點
                      </Text>
                    </View>
                  }
                </View>
                <View style={{ borderBottomWidth: 1 }}></View>
              </View>

            </View>
          }
        </View>
        :
        <TouchableWithoutFeedback onPress={() => { Keyboard.dismiss() }}>
          <View style={{ alignItems: 'center', marginTop: windowHeight / 3 }}>
            <View style={{ padding: windowHeight / 100 }}>
              <Text style={{ fontSize: windowHeight / 50, fontWeight: 'bold' }}>
                UMTEC - 數車收集器
              </Text>
            </View>
            <TextInput
              onChangeText={(res) => { setUserNum(res) }}
              value={userNum}
              style={styles.textInputStyle}
              label='調查員編號'
              mode='outlined'
              keyboardType='number-pad'
              dense
            />
            <TextInput
              onChangeText={(res) => { setLocations(res) }}
              value={locations}
              style={styles.textInputStyle}
              label='調查地點'
              mode='outlined'
              multiline
              dense
            />
            <TouchableOpacity
              style={[styles.buttonStylesListUnder, { marginTop: windowHeight / 100 }]}
              onPress={() => { logInAlert() }}
            >
              <Text>
                登入
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => {
            }}>
              <View style={{ marginTop: windowHeight / 3 }}>
                <Text>
                  Version : 1.6(videoCount) (2024/11/07)
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </TouchableWithoutFeedback>
      }
    </GestureHandlerRootView>

  );
};

const styles = StyleSheet.create({
  HeaderContiner: {
    alignItems: 'center',
    padding: windowHeight / 100,
  },
  buttonContiner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 0.13
  },
  buttonStyles: {
    borderWidth: 1,
    borderRadius: 5,
    justifyContent: 'center',
  },
  buttonStylesList: {
    justifyContent: 'center',
    borderRadius: 10,
    width: windowWidth / 5,
    height: windowHeight / 20,
    alignItems: 'center',
    backgroundColor: 'pink',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 2,
  },
  buttonStylesList2: {
    justifyContent: 'center',
    borderRadius: 10,
    width: windowWidth / 5,
    height: windowHeight / 20,
    alignItems: 'center',
    backgroundColor: '#dc8243',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 2,
  },
  buttonStylesList3: {
    justifyContent: 'center',
    borderRadius: 10,
    width: windowWidth / 5,
    height: windowHeight / 17,
    alignItems: 'center',
    backgroundColor: '#1d8eb6',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 2,
  },
  buttonStylesList4: {
    justifyContent: 'center',
    borderRadius: 10,
    width: windowWidth / 5,
    height: windowHeight / 17,
    alignItems: 'center',
    backgroundColor: '#18dca2',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 2,
  },
  buttonStylesListVertical: {
    justifyContent: 'center',
    borderRadius: 10,
    width: windowWidth / 5,
    height: windowHeight / 10,
    alignItems: 'center',
    backgroundColor: 'pink',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 2,
  },
  buttonStylesListUnder: {
    borderRadius: 10,
    width: windowWidth / 4.5,
    height: windowHeight / 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'pink',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 2,
  },
  buttonStylesListUnder2: {
    borderRadius: 10,
    width: windowWidth / 4.5,
    height: windowHeight / 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#dc8243',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 2,
  },
  buttonStylesListUnder3: {
    borderRadius: 10,
    width: windowWidth / 4.5,
    height: windowHeight / 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1d8eb6',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 2,
  },
  buttonStylesListUnder4: {
    borderRadius: 10,
    width: windowWidth / 4.5,
    height: windowHeight / 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#18dca2',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 2,
  },

  buttonStylesList2: {
    justifyContent: 'center',
    borderRadius: 10,
    width: windowWidth / 5,
    height: windowHeight / 20,
    alignItems: 'center',
    backgroundColor: '#dc8243',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 2,
  },

  buttonStylesListVertical2: {
    justifyContent: 'center',
    borderRadius: 10,
    width: windowWidth / 5,
    height: windowHeight / 10,
    alignItems: 'center',
    backgroundColor: '#dc8243',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 2,
  },

  buttonStylesList3: {
    justifyContent: 'center',
    borderRadius: 10,
    width: windowWidth / 5,
    height: windowHeight / 17,
    alignItems: 'center',
    backgroundColor: '#1d8eb6',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 2,
  },

  buttonStylesListVertical3: {
    justifyContent: 'center',
    borderRadius: 10,
    width: windowWidth / 5,
    height: windowHeight / 10,
    alignItems: 'center',
    backgroundColor: '#1d8eb6',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 2,
  },

  buttonTextStyle: {
    padding: windowHeight / 100,
    fontSize: windowHeight / 60,
    fontWeight: 'bold',
    alignSelf: 'center'
  },
  statusContiner: {
    alignItems: 'center',
  },
  statusTextStyles: {
    fontSize: windowHeight / 50,
    fontWeight: 'bold'
  },
  listStyle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: windowHeight / 50,
    paddingVertical: windowHeight / 200
  },
  listFontStyle: {
    fontSize: windowHeight / 50
  },
  textInputStyle: {
    width: windowWidth / 3,
  },
  directionNoticed: {
    marginTop: windowHeight / 100
  }
})

export default App;