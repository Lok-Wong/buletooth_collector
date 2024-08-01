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
import { TextInput } from 'react-native-paper';

import BluetoothSerial, { isConnected } from 'react-native-bluetooth-serial-next'
import moment from 'moment'
import RNFS, { appendFile } from 'react-native-fs'
import { TouchableOpacity, TouchableWithoutFeedback, GestureHandlerRootView } from 'react-native-gesture-handler';
import Geolocation from 'react-native-geolocation-service';
import RNBluetoothClassic, {
  BluetoothDevice
} from 'react-native-bluetooth-classic';


const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

const App = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [autoScanning, setAutoScanning] = useState(true);
  const [list, setList] = useState([]);
  const stopRef = useRef(true);
  const longitudeRef = useRef();
  const latitudeRef = useRef();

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


  const [startTime, setStartTime] = useState()

  const appState = useRef(AppState.currentState);
  const [appStateVisible, setAppStateVisible] = useState(appState.current);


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

  useEffect(() => {
    const subscription = AppState.addEventListener("change", nextAppState => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === "active"
      ) {
        startDiscovery()
      }

      if (
        appState.current.match(/inactive|active/) &&
        nextAppState === "background"
      ) {
        cancelDiscoverys()

      }

      appState.current = nextAppState;
      setAppStateVisible(appState.current);
    });

    return () => {
      subscription.remove();
    };
  }, []);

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


  requestAccessFineLocationPermission = async () => {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      {
        title: 'Access fine location required for discovery',
        message:
          'In order to perform discovery, you must enable/allow ' +
          'fine location access.',
        buttonNeutral: 'Ask Me Later"',
        buttonNegative: 'Cancel',
        buttonPositive: 'OK'
      }
    );
    if (granted === PermissionsAndroid.RESULTS.GRANTED) {
      console.log('PermissionsAndroid RESULTS GRANTED')
    } else {
      console.log('no')
    }
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  };

  startDiscovery = async () => {
    stopRef.current = false

    setAutoScanning(true)

    while (stopRef.current === false) {

      try {
        setIsScanning(true)
        let devices = await RNBluetoothClassic.startDiscovery();
        const folderPath = RNFS.ExternalStorageDirectoryPath + `/UMTEC/TravelCounting2022/${userNum}/`
        const path = RNFS.ExternalStorageDirectoryPath + `/UMTEC/TravelCounting2022/${userNum}/${userNum}-${locations.toLowerCase()}-${startTime}-buleTooth.csv`
        const deviceList = []

        console.log("devices", devices)

        devices.map((res) => {
          bleList = [
            res._nativeDevice.address,
            res._nativeDevice.majorClass,
            res._nativeDevice.name,
            res._nativeDevice.BlueToothType,
            res._nativeDevice.extra.rssi,
            moment().format('MMMM DD YYYY,h:mm:ss a'),
            // latitudeRef.current,
            // longitudeRef.current,
            userNum,
            locations
          ];
          deviceList.push(bleList)
          setList(prev => [...prev, bleList])
        }
        );


        const rowString = deviceList.map(res =>
          `${res[0]},${res[1]},${res[2]},${res[3]},${res[4]},${res[5]},${res[6]},${res[7]},${res[8]},${res[9]}\n`).join('')

        RNFS.appendFile(path, rowString, 'utf8')
          .then((res) => {
          })
          .catch((err) => {
            RNFS.mkdir(folderPath)
            RNFS.writeFile(path, rowString, 'utf8')
              .then((res) => {
              })
              .catch((err) => {
                console.warn('err: ' + err)
              })
          })
        // if (stopRef.current === true) {
        // await setIsScanning(false)
        // console.log('break')
        // stopRef.current = false
        // Geolocation.stopObserving()
        // break;
        // }
      }
      catch (err) {
        Alert.alert(
          'Error',
          "Error happen, Please restart the app.",
          [
            {
              text: 'Cancel',
              onPress: () => { },
              style: 'cancel'
            }
          ]
        )
      }
    }
  }

  cancelDiscoverys = async () => {
    stopRef.current = true
    setAutoScanning(false)

    try {
      let cancelled = await RNBluetoothClassic.cancelDiscovery();
    } catch (error) {
      Toast.show({
        text: `Error occurred while attempting to cancel discover devices`,
        duration: 2000
      });
    }
  }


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

  CountFunc = async (type, way, position) => {
    {
      await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        {
          title: 'Access file writting',
          message:
            'In order to write file, you must enable/allow ' +
            'write file access.',
          buttonNeutral: 'Ask Me Later"',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK'
        }
      )
      const folderPath = RNFS.ExternalStorageDirectoryPath + `/UMTEC/TravelCounting2024/${userNum}/`
      const path = RNFS.ExternalStorageDirectoryPath + `/UMTEC/TravelCounting2024/${userNum}/${userNum}-${locations.toLowerCase()}-${startTime}-counting.csv`
      const rowString = `${type},${way},${Date().toLocaleString()},${userNum},${locations},${position}\n`
      RNFS.appendFile(path, rowString, 'utf8')
        .catch((err) => {
          RNFS.mkdir(folderPath)
          RNFS.writeFile(path, rowString, 'utf8')
            .catch((err) => {
              console.warn('error: ' + err + '' + 'please restart tha app')
            })
        })
    }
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

    await requestAccessFineLocationPermission();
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
              {/* <Text>
                {latitudeRef.current},{longitudeRef.current}
              </Text> */}
            </View>

            <View style={{ alignItems: 'center', justifyContent: 'center', paddingHorizontal: windowWidth / 40 }}>
              <Text style={{ fontSize: windowHeight / 60, fontWeight: 'bold', paddingVertical: windowHeight / 100 }}>
                藍牙搜索器
              </Text>
              {
                stopRef.current === true ?
                  <View style={{ paddingHorizontal: windowWidth / 20, justifyContent: 'center' }}>
                    <TouchableOpacity
                      style={[styles.buttonStyles, { borderColor: '#000000' }]}
                      onPress={() => { startDiscovery() }}
                    >
                      <Text style={[styles.buttonTextStyle, { color: '#000000' }]}>
                        Scan
                      </Text>
                    </TouchableOpacity>
                  </View>
                  :
                  <TouchableOpacity
                    style={[styles.buttonStyles, { borderColor: '#000000' }]}
                    onPress={() => { cancelDiscoverys() }}
                  >
                    <Text style={[styles.buttonTextStyle, { color: '#000000' }]}>
                      cancel
                    </Text>
                  </TouchableOpacity>
              }
              <View style={styles.statusContiner}>
                {rednerStatus()}
              </View>
              <Text>
                己搜索設備長度: {list.length}
              </Text>
            </View>
            <View style={{ paddingHorizontal: windowWidth / 20, justifyContent: 'center' }}>
              <Text>
                藍牙重設
              </Text>
              <TouchableOpacity
                style={[styles.buttonStyles]}
                onPress={() => { resetBlueToothList() }}
                disabled={isScanning}
              >
                <Text style={[styles.buttonTextStyle, { color: isScanning ? '#676767' : '#000000' }]}>
                  Reset
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={{ borderBottomWidth: 1 }}></View>

          <View style={{ flex: 1 }}>
            <View style={{ flex: 0.7 }}>
              <View style={{ flexDirection: 'row' }}>
                {userNum && locations ?
                  <View style={{ flex: 1, borderRightWidth: 1, alignItems: 'center', padding: windowHeight / 100, flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text>
                      方向:
                    </Text>
                    <TextInput
                      style={{ fontWeight: 'bold', fontSize: windowHeight / 70, width: windowWidth / 8, height: windowHeight / 24 }}
                      placeholder="方向"
                      onChangeText={prop => { setTypeA(prop) }}
                      value={typeA}
                    />
                    <Text>
                      地點:
                    </Text>
                    <TextInput
                      style={{ fontWeight: 'bold', fontSize: windowHeight / 70, width: windowWidth / 8, height: windowHeight / 24 }}
                      placeholder="地點"
                      onChangeText={prop => { setPositionA(prop) }}
                      value={positionA}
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
                    <TextInput
                      style={{ fontWeight: 'bold', fontSize: windowHeight / 70, width: windowWidth / 5.5, height: windowHeight / 24 }}
                      placeholder="請先輸入方向"
                      onChangeText={prop => setTypeB(prop)}
                      value={typeB}
                    />
                    <Text>
                      地點:
                    </Text>
                    <TextInput
                      style={{ fontWeight: 'bold', fontSize: windowHeight / 70, width: windowWidth / 6.5, height: windowHeight / 24 }}
                      placeholder="請輸入地點"
                      onChangeText={prop => setPositionB(prop)}
                      value={positionB}
                    />
                  </View>
                  :
                  null
                }
              </View>

              <View style={{ flexDirection: 'row', flex: 1, height: windowHeight }}>

                {typeA && positionA ?
                  <View style={{ flex: 1, borderRightWidth: 1, justifyContent: 'flex-end', paddingVertical: windowHeight / 50 }}>
                    {/* <View style={styles.listStyle}>
                      <TouchableOpacity
                      style={styles.buttonStylesList}
                        onPress={() => {
                          setHugeBusA(hugeBusA+1);
                          CountFunc('Bus',typeA,positionA)
                        }}
                      >
                        <Text style={styles.listFontStyle}>
                          巴士
                        </Text>
                      </TouchableOpacity>
                      <Text style={styles.listFontStyle}>
                        {hugeBusA-1}
                      </Text>
                    </View> */}

                    <View style={styles.listStyle}>
                      <TouchableOpacity
                        style={styles.buttonStylesList}
                        onPress={() => {
                          setOtherA(otherA + 1);
                          CountFunc('other', typeA, positionA)
                        }}
                      >
                        <Text style={styles.listFontStyle}>
                          其他
                        </Text>
                      </TouchableOpacity>
                      <Text style={styles.listFontStyle}>
                        {otherA - 1}
                      </Text>
                    </View>

                    <View style={styles.listStyle}>
                      <TouchableOpacity
                        style={styles.buttonStylesList}
                        onPress={() => {
                          setTourBusA(tourBusA + 1);
                          CountFunc('tourBus', typeA, positionA)
                        }}
                      >
                        <Text style={styles.listFontStyle}>
                          旅遊巴
                        </Text>
                      </TouchableOpacity>
                      <Text style={styles.listFontStyle}>
                        {tourBusA - 1}
                      </Text>
                    </View>

                    <View style={styles.listStyle}>
                      <TouchableOpacity
                        style={styles.buttonStylesList}
                        onPress={() => {
                          setTruckA(truckA + 1);
                          CountFunc('truck', typeA, positionA)
                        }}
                      >
                        <Text style={styles.listFontStyle}>
                          貨車
                        </Text>
                      </TouchableOpacity>
                      <Text style={styles.listFontStyle}>
                        {truckA - 1}
                      </Text>
                    </View>

                    <View style={styles.listStyle}>
                      <TouchableOpacity
                        style={styles.buttonStylesList}
                        onPress={() => {
                          setMiddleBusA(middleBusA + 1);
                          CountFunc('hugeVehicle', typeA, positionA)
                        }}
                      >
                        <Text style={styles.listFontStyle}>
                          巴士
                        </Text>
                      </TouchableOpacity>
                      <Text style={styles.listFontStyle}>
                        {middleBusA - 1}
                      </Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
                      <View style={{ alignItems: 'center' }}>
                        <Text style={styles.listFontStyle}>
                          普通車輛
                        </Text>
                        <Text style={styles.listFontStyle}>
                          {compactCarA - 1}
                        </Text>
                        <TouchableOpacity
                          style={styles.buttonStylesListUnder}
                          onPress={() => {
                            setCompactCarA(compactCarA + 1);
                            CountFunc('CompactCar', typeA, positionA);
                          }}>
                          <Text style={styles.listFontStyle}>
                            +1
                          </Text>
                        </TouchableOpacity>
                      </View>
                      <View style={{ alignItems: 'center' }}>
                        <Text style={styles.listFontStyle}>
                          電單車/單車
                        </Text>
                        <Text style={styles.listFontStyle}>
                          {motorCycleA - 1}
                        </Text>
                        <TouchableOpacity
                          style={styles.buttonStylesListUnder}
                          onPress={() => {
                            setMotoCycleA(motorCycleA + 1);
                            CountFunc('MotorCycle/bicycle', typeA, positionA);
                          }}>
                          <Text style={styles.listFontStyle}>
                            +1
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                  :
                  <View style={{ flex: 1, borderRightWidth: 1, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontSize: windowWidth / 23 }}>
                      請於上方輸入方向及地點
                    </Text>
                  </View>
                }

                {typeB && positionB ?
                  <View style={{ flex: 1, borderLeftWidth: 1, justifyContent: 'flex-end', paddingVertical: windowHeight / 50 }}>
                    {/* <View style={styles.listStyle}>
                      <Text style={styles.listFontStyle}>
                        {hugeBusB-1}
                      </Text>
                      <TouchableOpacity
                      style={styles.buttonStylesList}
                        onPress={() => {
                          setHugeBusB(hugeBusB+1);
                          CountFunc('Bus',typeB,positionB)
                        }}
                      >
                        <Text style={styles.listFontStyle}>
                          巴士
                        </Text>
                      </TouchableOpacity>
                    </View> */}

                    <View style={styles.listStyle}>
                      <Text style={styles.listFontStyle}>
                        {otherB - 1}
                      </Text>
                      <TouchableOpacity
                        style={styles.buttonStylesList}
                        onPress={() => {
                          setOtherB(otherB + 1);
                          CountFunc('other', typeB, positionB)
                        }}
                      >
                        <Text style={styles.listFontStyle}>
                          其他
                        </Text>
                      </TouchableOpacity>
                    </View>

                    <View style={styles.listStyle}>
                      <Text style={styles.listFontStyle}>
                        {tourBusB - 1}
                      </Text>
                      <TouchableOpacity
                        style={styles.buttonStylesList}
                        onPress={() => {
                          setTourBusB(tourBusB + 1);
                          CountFunc('tourBus', typeB, positionB)
                        }}
                      >
                        <Text style={styles.listFontStyle}>
                          旅遊巴
                        </Text>
                      </TouchableOpacity>
                    </View>

                    <View style={styles.listStyle}>
                      <Text style={styles.listFontStyle}>
                        {truckB - 1}
                      </Text>
                      <TouchableOpacity
                        style={styles.buttonStylesList}
                        onPress={() => {
                          setTruckB(truckB + 1);
                          CountFunc('truck', typeB, positionB)
                        }}
                      >
                        <Text style={styles.listFontStyle}>
                          貨車
                        </Text>
                      </TouchableOpacity>
                    </View>

                    <View style={styles.listStyle}>
                      <Text style={styles.listFontStyle}>
                        {middleBusB - 1}
                      </Text>
                      <TouchableOpacity
                        style={styles.buttonStylesList}
                        onPress={() => {
                          setMiddleBusB(middleBusB + 1);
                          CountFunc('hugeVehicle', typeB, positionB)
                        }}
                      >
                        <Text style={styles.listFontStyle}>
                          巴士
                        </Text>
                      </TouchableOpacity>
                    </View>

                    <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
                      <View style={{ alignItems: 'center' }}>
                        <Text style={styles.listFontStyle}>
                          電單車/單車
                        </Text>
                        <Text style={styles.listFontStyle}>
                          {motorCycleB - 1}
                        </Text>
                        <TouchableOpacity
                          style={styles.buttonStylesListUnder}
                          onPressIn={() => {
                            setMotoCycleB(motorCycleB + 1);
                            CountFunc('MotorCycle/bicycle', typeB, positionB)
                          }}

                        >
                          <Text style={styles.listFontStyle}>
                            +1
                          </Text>
                        </TouchableOpacity>
                      </View>
                      <View style={{ alignItems: 'center' }}>
                        <Text style={styles.listFontStyle}>
                          普通車輛
                        </Text>
                        <Text style={styles.listFontStyle}>
                          {compactCarB - 1}
                        </Text>
                        <TouchableOpacity
                          style={styles.buttonStylesListUnder}
                          onPressIn={() => {
                            setCompactCarB(compactCarB + 1);
                            CountFunc('CompactCar', typeB, positionB)
                          }}
                        >
                          <Text style={styles.listFontStyle}>
                            +1
                          </Text>
                        </TouchableOpacity>
                      </View>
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

            <View style={{ borderBottomWidth: 1 }}></View>

            <View style={{ flexDirection: "row", flex: 0.3 }}>
              <View style={{ flex: 0.5, borderRightWidth: 0.5 }}>
                {typeA && positionA ?

                  <View style={{ alignItems: "center" }}>
                    <Text style={{ fontSize: windowHeight / 38 }}>
                      {humanA - 1}
                    </Text>
                    <TouchableOpacity
                      style={{
                        marginTop: windowHeight / 70,
                        justifyContent: 'center',
                        borderRadius: 10,
                        padding: windowHeight / 300,
                        width: windowWidth / 2.5,
                        height: windowHeight / 7,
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
                      }}
                      onPress={() => {
                        setHumanA(humanA + 1);
                        CountFunc('human', typeA, positionA)
                      }}
                    >
                      <Text style={styles.listFontStyle}>
                        人
                      </Text>
                    </TouchableOpacity>
                  </View>
                  :
                  null
                }
              </View>
              <View style={{ flex: 0.5, borderLeftWidth: 0.5 }}>
                {typeB && positionB ?

                  <View style={{ alignItems: "center" }}>
                    <Text style={{ fontSize: windowHeight / 38 }}>
                      {humanB - 1}
                    </Text>
                    <TouchableOpacity
                      style={{
                        marginTop: windowHeight / 70,
                        justifyContent: 'center',
                        borderRadius: 10,
                        padding: windowHeight / 300,
                        width: windowWidth / 2.5,
                        height: windowHeight / 7,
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
                      }}
                      onPress={() => {
                        setHumanB(humanB + 1);
                        CountFunc('human', typeB, positionB)
                      }}
                    >
                      <Text style={styles.listFontStyle}>
                        人
                      </Text>
                    </TouchableOpacity>
                  </View>
                  :
                  null
                }
              </View>
            </View>


            {/* <View style ={{flex:0.5}}>
              <View style={{flexDirection:'row'}}>
                { userNum && locations ?
                <View style={{flex:1,borderRightWidth:1,alignItems:'center',padding:windowHeight/100,flexDirection:'row',justifyContent:'space-around'}}>
                  <Text>
                    方向:
                  </Text>
                  <TextInput 
                    style={{fontWeight:'bold',fontSize:windowHeight/70,width:windowWidth/5.5,height:windowHeight/24}}
                    placeholder = "請先輸入方向"
                    onChangeText = {prop => setTypeC(prop)}
                    value = {typeC}
                  />
                  <Text>
                    地點:
                  </Text>
                  <TextInput 
                    style={{fontWeight:'bold',fontSize:windowHeight/70,width:windowWidth/6.5,height:windowHeight/24}}
                    placeholder = "請輸入地點"
                    onChangeText = {prop => setPositionC(prop)}
                    value = {positionC}
                  />
                </View>
                :
                null
                }
                {userNum && locations ?
                <View style={{flex:1,borderRightWidth:1,alignItems:'center',padding:windowHeight/100,flexDirection:'row',justifyContent:'space-around'}}>
                  <Text>
                    方向:
                  </Text>
                  <TextInput 
                    style={{fontWeight:'bold',fontSize:windowHeight/70,width:windowWidth/5.5,height:windowHeight/24}}
                    placeholder = "請先輸入方向"
                    onChangeText = {prop => setTypeD(prop)}
                    value = {typeD}

                  />
                  <Text>
                    地點:
                  </Text>
                  <TextInput 
                    style={{fontWeight:'bold',fontSize:windowHeight/70,width:windowWidth/6.5,height:windowHeight/24}}
                    placeholder = "請輸入地點"
                    onChangeText = {prop => setPositionD(prop)}
                    value = {positionD}
                  />
                </View>
                :
                null
                }
              </View>

              <View style={{flexDirection:'row',flex:1}}>
                
                { typeC & positionC?
                  <View style={{flex:1,borderRightWidth:1,justifyContent:'flex-end',paddingVertical:windowHeight/50}}>
                    <View style={styles.listStyle}>
                      <TouchableOpacity
                      style={styles.buttonStylesList}
                        onPress={() => {
                          setHugeBusC(hugeBusC+1);
                          CountFunc('Bus',typeC,positionC)
                        }}
                      >
                        <Text style={styles.listFontStyle}>
                          巴士
                        </Text>
                      </TouchableOpacity>
                      <Text style={styles.listFontStyle}>
                        {hugeBusC-1}
                      </Text>
                    </View>
                    <View style={styles.listStyle}>
                      <TouchableOpacity
                      style={styles.buttonStylesList}
                        onPress={() => {
                          setMiddleBusC(middleBusC+1);
                          CountFunc('hugeVehicle',typeC,positionC)
                        }}
                      >               
                        <Text style={styles.listFontStyle}>
                          大型車輛
                        </Text>
                      </TouchableOpacity>
                      <Text style={styles.listFontStyle}>
                        {middleBusC-1}
                      </Text>
                    </View>
                    <View style={{flexDirection:'row',justifyContent:'space-around'}}>
                      <View style={{alignItems:'center'}}>
                        <Text style={styles.listFontStyle}>
                          普通車輛
                        </Text>
                        <Text style={styles.listFontStyle}>
                          {compactCarC-1}
                        </Text>
                        <TouchableOpacity 
                        style={styles.buttonStylesListUnder}
                        onPress={() => {
                          setCompactCarC(compactCarC + 1);
                          CountFunc('CompactCar',typeC,positionC);
                        }}>
                          <Text style={styles.listFontStyle}>
                            +1
                          </Text>
                        </TouchableOpacity>
                      </View>
                      <View style={{alignItems:'center'}}>
                        <Text style={styles.listFontStyle}>
                          電單車/單車
                        </Text>
                        <Text style={styles.listFontStyle}>
                          {motorCycleC-1}
                        </Text>
                        <TouchableOpacity 
                        style={styles.buttonStylesListUnder}
                        onPress={() => {
                          setMotoCycleC(motorCycleC + 1);
                          CountFunc('MotorCycle/bicycle',typeC,positionC);
                        }}>
                          <Text style={styles.listFontStyle}>
                            +1
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                  :
                  <View style={{flex:1,borderRightWidth:1,alignItems:'center',justifyContent:'center'}}>
                    <Text style={{fontSize:windowWidth/23}}>
                      請於上方輸入方向及地點
                    </Text>
                  </View>
                }

                { typeD & positionD?
                  <View style={{flex:1,borderLeftWidth:1,justifyContent:'flex-end',paddingVertical:windowHeight/50}}>      
                    <View style={styles.listStyle}>
                      <Text style={styles.listFontStyle}>
                        {hugeBusD-1}
                      </Text>
                      <TouchableOpacity
                      style={styles.buttonStylesList}
                        onPress={() => {
                          setHugeBusD(hugeBusD+1);
                          CountFunc('Bus',typeD,positionD)
                        }}
                      >
                        <Text style={styles.listFontStyle}>
                          巴士
                        </Text>
                      </TouchableOpacity>
                    </View>
                    <View style={styles.listStyle}>
                      <Text style={styles.listFontStyle}>
                        {middleBusD-1}
                      </Text>
                      <TouchableOpacity
                      style={styles.buttonStylesList}
                        onPress={() => {
                          setMiddleBusD(middleBusD+1);
                          CountFunc('hugeVehicle',typeD,positionD)
                        }}
                      >              
                      <Text style={styles.listFontStyle}>
                        大型車輛
                      </Text>
                    </TouchableOpacity>
                    </View>
                    <View style={{flexDirection:'row',justifyContent:'space-around'}}>
                      <View style={{alignItems:'center'}}>
                        <Text style={styles.listFontStyle}>
                          電單車/單車
                        </Text>
                        <Text style={styles.listFontStyle}>
                          {motorCycleD-1}
                        </Text>
                        <TouchableOpacity
                          style={styles.buttonStylesListUnder}
                          onPressIn={() => {
                            setMotoCycleD(motorCycleD+1);
                            CountFunc('MotorCycle/bicycle',typeD,positionD)
                          }}
                          
                        >
                          <Text style={styles.listFontStyle}>
                            +1
                          </Text>
                        </TouchableOpacity>
                      </View>
                      <View style={{alignItems:'center'}}>
                        <Text style={styles.listFontStyle}>
                          普通車輛
                        </Text>
                        <Text style={styles.listFontStyle}>
                          {compactCarD-1}
                        </Text>
                        <TouchableOpacity
                          style={styles.buttonStylesListUnder}
                          onPressIn={() => {
                            setCompactCarD(compactCarD+1);
                            CountFunc('CompactCar',typeD,positionD)
                          }}
                      >
                          <Text style={styles.listFontStyle}>
                            +1
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                  :
                  <View style={{flex:1,borderRightWidth:1,alignItems:'center',justifyContent:'center'}}>
                    <Text style={{fontSize:windowWidth/23}}>
                      請於上方輸入方向及地點
                    </Text>
                  </View>
                }
              </View> 
            </View> */}

          </View>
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
                  Version : 1.3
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
    flex: 0.2
  },
  buttonStyles: {
    borderWidth: 1,
    borderRadius: 5,
    justifyContent: 'center',
  },
  buttonStylesList: {
    borderRadius: 10,
    padding: windowHeight / 300,
    width: windowWidth / 4,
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
    padding: windowHeight / 300,
    width: windowWidth / 5,
    height: windowHeight / 16,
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
    padding: windowWidth / 50,
  },
  listFontStyle: {
    fontSize: windowHeight / 38
  },
  textInputStyle: {
    width: windowWidth / 3,
  },
  directionNoticed: {
    marginTop: windowHeight / 100
  }
})

export default App;