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
  BackHandler
} from 'react-native';
import { TextInput } from 'react-native-paper';

import BluetoothSerial, { isConnected } from 'react-native-bluetooth-serial-next'
import moment from 'moment'
import RNFS, { appendFile } from 'react-native-fs'
import {  TouchableOpacity, TouchableWithoutFeedback , GestureHandlerRootView } from 'react-native-gesture-handler';
import Geolocation from 'react-native-geolocation-service';
import RNBluetoothClassic, {
  BluetoothDevice
} from 'react-native-bluetooth-classic';


const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

const App = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [autoScanning, setAutoScanning] =  useState(true);
  const [list, setList] = useState([]);
  const stopRef = useRef(false);
  const longitudeRef = useRef();
  const latitudeRef = useRef();

  const [userNum, setUserNum] = useState()
  const [locations, setLocations] = useState()

  const [compactCarA, setCompactCarA] = useState(1)
  const [motorCycleA, setMotoCycleA] = useState(1)
  const [taxtA, setTaxtA] = useState(1)
  const [middleBusA, setMiddleBusA] = useState(1)
  const [hugeBusA, setHugeBusA] =useState(1)
  const [tourBusA, setTourBusA] = useState(1)
  const [truckA, setTruckA] = useState(1)
  const [hugeTruckA, setHugeTruckA] = useState(1)
  const [otherA, setOtherA] = useState(1)
  const [resverA, setResverA] =useState(1)

  const [compactCarB, setCompactCarB] = useState(1)
  const [motorCycleB, setMotoCycleB] = useState(1)
  const [taxtB, setTaxtB] = useState(1)
  const [middleBusB, setMiddleBusB] = useState(1)
  const [hugeBusB, setHugeBusB] =useState(1)
  const [tourBusB, setTourBusB] = useState(1)
  const [truckB, setTruckB] = useState(1)
  const [hugeTruckB, setHugeTruckB] = useState(1)
  const [otherB, setOtherB] = useState(1)
  const [resverB, setResverB] =useState(1)
  const [isLogged, setIsLogged] = useState(false)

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
        RNFS.readDir(RNFS.ExternalStorageDirectoryPath ) // On Android, use "RNFS.DocumentDirectoryPath" (MainBundlePath is not defined)
        .then((result) => {
        //
        let appFolder = 'projectB'
        let path = RNFS.ExternalStorageDirectoryPath+'/'+appFolder;
        RNFS.mkdir(path).catch((error)=>{console.log(error)})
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

  // getFinLocationPermission = async () => {
  //   const abc = await PermissionsAndroid.request(
  //     PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
  //     {
  //       title: "Permission",
  //       message: "swahiliPodcast needs to read storage "
  //     }
  //   );
  //   console.log(abc)
  // }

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

  requestAccessFineLocationPermission = async() => {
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
    if (granted === PermissionsAndroid.RESULTS.GRANTED){
      console.log('PermissionsAndroid RESULTS GRANTED')
    } else {
      console.log('no')
    }
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  };
  
  startDiscovery = async () => {
    await requestAccessFineLocationPermission();
    await BluetoothSerial.requestEnable();
    setAutoScanning(true)

    while (autoScanning===true){ 
      Geolocation.getCurrentPosition(
        (info) => {
          console.log('GG: ' + JSON.stringify(info))
            latitudeRef.current=info.coords.latitude
            longitudeRef.current=info.coords.longitude
        },
        (err) => console.log(err),
        {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 360
        })

      try{
      setIsScanning(true)
      const devices = await RNBluetoothClassic.startDiscovery();
      const folderPath = RNFS.ExternalStorageDirectoryPath + `/projectB/${userNum}/`
      const path = RNFS.ExternalStorageDirectoryPath + `/projectB/${userNum}/${userNum}-${locations.toLowerCase()}-${moment().format('MMMM-DD-YYYY')}.csv`
      const deviceList = []  

      devices.map((res) => {
         bleList= [
            res._nativeDevice.address,
            res._nativeDevice.majorClass,
            res._nativeDevice.name,
            res._nativeDevice.BlueToothType,
            res._nativeDevice.extra.rssi,
            moment().format('MMMM DD YYYY,h:mm:ss a'),
            latitudeRef.current,
            longitudeRef.current,
            userNum,
            locations
         ];
        deviceList.push(bleList)
        setList(prev=>[...prev,bleList])
        console.log('bleList: ' + JSON.stringify(res))
      });

      const rowString = deviceList.map(res => 
        `${res[0]},${res[1]},${res[2]},${res[3]},${res[4]},${res[5]},${res[6]},${res[7]},${res[8]},${res[9]}\n`).join('')

      RNFS.appendFile(path,rowString,'utf8')
      .then((res) => {
      })
      .catch((err) => {
        RNFS.mkdir(folderPath)
        RNFS.writeFile(path,rowString,'utf8')
        .then((res) => {
        })
        .catch((err) => {
          console.warn('err: ' + err)
        })
      })
        if (stopRef.current === true) {
        await setIsScanning(false)
        console.log('break')
        stopRef.current = false
        Geolocation.stopObserving()
        break;
        }
      }
      catch (err) {
        console.log(err)
        Alert.alert(
          'Error',
          "Error happen, Please restart the app.",
          [
            {
              text : 'Cancel',
              onPress : () => {},
              style:'cancel'
            }
          ]
        )
      } 
    }
  }

  cancelDiscovery = async () => {
    stopRef.current = true
    console.log(stopRef.current)
    try {
      await BluetoothSerial.cancelDiscovery();
    } catch(error) {
      ToastAndroid.show({
        text: `Error occurred while attempting to cancel discover devices`,
        duration: 2000
      });
    }
  }     


  rednerStatus = () => {
    switch (isScanning) {
      case true:
        return(
          <Text style={[styles.statusTextStyles,{color:'green'}]}>
           scanning...
          </Text>
        );    
      default:
        return(
          <Text style={styles.statusTextStyles}>
            noEvent
          </Text>
        );
    }
  }

  CountFunc = async (type,way) => {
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
    
    const folderPath = RNFS.ExternalStorageDirectoryPath + `/projectB/${userNum}/`
    const path = RNFS.ExternalStorageDirectoryPath + `/projectB/${userNum}/${userNum}-${locations.toLowerCase()}-${moment().format('MMMM-DD-YYYY')}-counting.csv`
    const rowString = `${type},${way},${Date().toLocaleString()},${userNum},${locations}\n`
    RNFS.appendFile(path,rowString,'utf8')
    .catch((err) => {
      RNFS.mkdir(folderPath)
      RNFS.writeFile(path,rowString,'utf8')
      .catch((err) => {
        console.warn('error: ' + err +'' +'please restart tha app')
      })
    })
  }

  resetCount = () => {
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
  }

  resetBlueToothList = () => {
    setList([])
  }

  getGeoLocation = () => {
    Geolocation.getCurrentPosition(
      (info) => {
        console.log('GG')
        setLatitude(info.coords.latitude);
        setLongitude(info.coords.longitude);
      },
      (err) => console.log(err)),
      {
        maximumAge : 0,
      }    
    console.warn('Latitude: ' + latitude +' , ' + 'Longitude: ' + longitude)
  }

  logInAlert = () => {
    if (userNum && locations) 
    {
    Alert.alert(
      "登入",
      `確認以下信息\n 調查員:${userNum}\n 調查地點:${locations}`,
      [
        {
          text: "取消",
          onPress: () => console.log("Cancel Pressed"),
          style: "cancel"
        },
        { text: "確定", onPress: () => setIsLogged(true) }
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
    <GestureHandlerRootView>
      { isLogged ?
        <View>
          <View style={styles.buttonContiner}>
            <TouchableOpacity 
              style={{alignItems:'center',justifyContent:'center',paddingHorizontal:windowWidth/40}}
              onPress={() => {ToastAndroid.show('如發現錯誤，請通知督導員以作記錄。',ToastAndroid.LONG)}}
              >
              <Text style={{fontSize:windowHeight/60,fontWeight:'bold',paddingVertical:windowHeight/200}}>
                調查員：{userNum}
              </Text>
              <Text style={{fontSize:windowHeight/60,fontWeight:'bold',paddingVertical:windowHeight/200}}>
                調查地址： {locations}
              </Text>
            </TouchableOpacity>

            <View style={{alignItems:'center',justifyContent:'center',paddingHorizontal:windowWidth/40}}>
              <Text style={{fontSize:windowHeight/60,fontWeight:'bold',paddingVertical:windowHeight/100}}>
                藍牙搜索器
              </Text>
              {
                isScanning === false ? 
                <View style={{paddingHorizontal:windowWidth/20,justifyContent:'center'}}>
                  <TouchableOpacity 
                    style={[styles.buttonStyles,{borderColor: isScanning? '#676767' : '#000000'}]} 
                    onPress={() => {startDiscovery()}}
                    disabled = {isScanning}
                    >
                    <Text style={[styles.buttonTextStyle,{color: isScanning? '#676767':'#000000'}]}>
                      Scan
                    </Text>
                  </TouchableOpacity>
                </View>
              :
                <TouchableOpacity 
                  style={[styles.buttonStyles,{borderColor: !isScanning? '#676767' : '#000000'}]} 
                  onPress={() => {cancelDiscovery()}}
                  disabled = {!isScanning}
                >
                  <Text style={[styles.buttonTextStyle,{color: !isScanning? '#676767':'#000000'}]}>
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
            <View style={{paddingHorizontal:windowWidth/20,justifyContent:'center'}}>
              <Text>
                藍牙重設
              </Text>
              <TouchableOpacity 
                style={[styles.buttonStyles]} 
                onPress={() => {resetBlueToothList()}}
                >
                <Text style={[styles.buttonTextStyle,{color: isScanning? '#676767':'#000000'}]}>
                  Reset
                </Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={{borderBottomWidth:1,marginHorizontal:windowWidth/50,marginTop:windowHeight/100}}></View>
            <View style={{flexDirection:'row'}}>
              { userNum && locations ?
              <View style={{flex:1,alignItems:'center',borderRightWidth:1}}>
                <Text style={{fontWeight:'bold',fontSize:windowHeight/40}}>
                  方向a
                </Text>
              </View>
              :
              null
              }
              {userNum && locations ?
              <View style={{flex:1,alignItems:'center',borderLeftWidth:1}}>
                <Text style={{fontWeight:'bold',fontSize:windowHeight/40}}>
                  方向b
                </Text>
              </View>
              :
              null
              }
            </View>
            <View style={{flexDirection:'row'}}>
              <View style={{flex:1,borderRightWidth:1}}>
                <View style={styles.listStyle}>
                  <TouchableOpacity
                    style={styles.buttonStylesList}
                    onPress={() => {
                      setResverA(resverA+1);
                      CountFunc('Resver','A',resverA)
                    }}
                  >
                    <Text style={styles.listFontStyle}>
                      空
                    </Text>
                  </TouchableOpacity>
                  <Text style={styles.listFontStyle}>
                    {resverA-1}
                  </Text>
                </View>
                <View style={styles.listStyle}>
                  <TouchableOpacity
                    style={styles.buttonStylesList}
                    onPress={() => {
                      setOtherA(otherA+1);
                      CountFunc('Other','A',otherA)
                    }}
                  >
                    <Text style={styles.listFontStyle}>
                      其他
                    </Text>
                  </TouchableOpacity>
                  <Text style={styles.listFontStyle}>
                    {otherA-1}
                  </Text>
                </View>
                <View style={styles.listStyle}>
                  <TouchableOpacity
                    style={styles.buttonStylesList}
                      onPress={() => {
                        setTruckA(truckA+1);
                        CountFunc('Truck','A',truckA)
                      }}
                    >
                    <Text style={styles.listFontStyle}>
                      小型貨車
                    </Text>
                  </TouchableOpacity>
                  <Text style={styles.listFontStyle}>
                    {truckA-1}
                  </Text>
                </View>
                <View style={styles.listStyle}>
                <TouchableOpacity
                  style={styles.buttonStylesList}
                    onPress={() => {
                      setHugeTruckA(hugeTruckA+1);
                      CountFunc('HugeTruck','A',hugeTruckA)
                    }}
                  >
                    <Text style={styles.listFontStyle}>
                      大型貨車
                    </Text>
                  </TouchableOpacity>
                  <Text style={styles.listFontStyle}>
                    {hugeTruckA-1}
                  </Text>
                </View>
                <View style={styles.listStyle}>
                  <TouchableOpacity
                    style={styles.buttonStylesList}
                      onPress={() => {
                        setTourBusA(tourBusA+1);
                        CountFunc('TourBus','A',tourBusA)
                      }}
                  >
                    <Text style={styles.listFontStyle}>
                      旅遊巴
                    </Text>
                  </TouchableOpacity>
                  <Text style={styles.listFontStyle}>
                    {tourBusA-1}
                  </Text>
                </View>
                <View style={styles.listStyle}>
                  <TouchableOpacity
                  style={styles.buttonStylesList}
                    onPress={() => {
                      setHugeBusA(hugeBusA+1);
                      CountFunc('HugeBus','A',hugeBusA)
                    }}
                  >
                    <Text style={styles.listFontStyle}>
                      大型巴士
                    </Text>
                  </TouchableOpacity>
                  <Text style={styles.listFontStyle}>
                    {hugeBusA-1}
                  </Text>
                </View>
                <View style={styles.listStyle}>
                  <TouchableOpacity
                  style={styles.buttonStylesList}
                    onPress={() => {
                      setMiddleBusA(middleBusA+1);
                      CountFunc('MiddleBus','A',middleBusA)
                    }}
                  >               
                    <Text style={styles.listFontStyle}>
                      中型巴士
                    </Text>
                  </TouchableOpacity>
                  <Text style={styles.listFontStyle}>
                    {middleBusA-1}
                  </Text>
                </View>
                <View style={styles.listStyle}>
                  <TouchableOpacity
                  style={styles.buttonStylesList}
                  onPress={() => {
                    setTaxtA(taxtA+1);
                    CountFunc('Taxi','A',taxtA)
                  }}
                  >
                    <Text style={styles.listFontStyle}>
                      的士
                    </Text>
                  </TouchableOpacity>
                  <Text style={styles.listFontStyle}>
                    {taxtA-1}
                  </Text>
                </View>
                <View style={{flexDirection:'row',justifyContent:'space-around'}}>
                  <View style={{alignItems:'center'}}>
                    <Text style={styles.listFontStyle}>
                      私家車
                    </Text>
                    <Text style={styles.listFontStyle}>
                      {compactCarA-1}
                    </Text>
                    <TouchableOpacity 
                    style={styles.buttonStylesListUnder}
                    onPress={() => {
                      setCompactCarA(compactCarA + 1);
                      CountFunc('CompactCar','A',compactCarA);
                    }}>
                      <Text style={styles.listFontStyle}>
                        +1
                      </Text>
                    </TouchableOpacity>
                  </View>
                  <View style={{alignItems:'center'}}>
                    <Text style={styles.listFontStyle}>
                      電單車
                    </Text>
                    <Text style={styles.listFontStyle}>
                      {motorCycleA-1}
                    </Text>
                    <TouchableOpacity 
                    style={styles.buttonStylesListUnder}
                    onPress={() => {
                      setMotoCycleA(motorCycleA + 1);
                      CountFunc('MotorCycle','A',motorCycleA);
                    }}>
                      <Text style={styles.listFontStyle}>
                        +1
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
              <View style={{flex:1,borderLeftWidth:1}}>
                <View style={styles.listStyle}>
                  <Text style={styles.listFontStyle}>
                    {resverB-1}
                  </Text>
                  <TouchableOpacity
                    style={styles.buttonStylesList}
                    onPress={() => {
                      setResverB(resverB+1);
                      CountFunc('Resver','B',resverB)
                    }}  
                  >
                    <Text style={styles.listFontStyle}>
                      空
                    </Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.listStyle}>
                  <Text style={styles.listFontStyle}>
                    {otherB-1}
                  </Text>
                  <TouchableOpacity
                    style={styles.buttonStylesList}
                    onPress={() => {
                      setOtherB(otherB+1);
                      CountFunc('Other','B',otherB)
                    }}
                  >
                    <Text style={styles.listFontStyle}>
                      其他
                    </Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.listStyle}>
                  <Text style={styles.listFontStyle}>
                    {hugeTruckB-1}
                  </Text>
                  <TouchableOpacity
                    style={styles.buttonStylesList}
                    onPress={() => {
                      setHugeTruckB(hugeTruckB+1);
                      CountFunc('HugeTruck','B',hugeTruckB)
                    }}
                  > 
                    <Text style={styles.listFontStyle}>
                      大型貨車
                    </Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.listStyle}>
                  <Text style={styles.listFontStyle}>
                    {truckB-1}
                  </Text>
                  <TouchableOpacity
                    style={styles.buttonStylesList}
                    onPress={() => {
                      setTruckB(truckB+1);
                      CountFunc('Truck','B',truckB)
                    }}
                  >
                    <Text style={styles.listFontStyle}>
                      小型貨車
                    </Text>
                </TouchableOpacity>
                </View>
                <View style={styles.listStyle}>
                  <Text style={styles.listFontStyle}>
                    {tourBusB-1}
                  </Text>
                  <TouchableOpacity
                    style={styles.buttonStylesList}
                    onPress={() => {
                      setTourBusB(tourBusB+1);
                      CountFunc('TourBus','B',tourBusB)
                    }}
                  >              
                    <Text style={styles.listFontStyle}>
                      旅遊巴
                    </Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.listStyle}>
                  <Text style={styles.listFontStyle}>
                    {hugeBusB-1}
                  </Text>
                  <TouchableOpacity
                  style={styles.buttonStylesList}
                    onPress={() => {
                      setHugeBusB(hugeBusB+1);
                      CountFunc('HugeBus','B',hugeBusB)
                    }}
                  >
                    <Text style={styles.listFontStyle}>
                      大型巴士
                    </Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.listStyle}>
                  <Text style={styles.listFontStyle}>
                    {middleBusB-1}
                  </Text>
                  <TouchableOpacity
                  style={styles.buttonStylesList}
                    onPress={() => {
                      setMiddleBusB(middleBusB+1);
                      CountFunc('MiddleBus','B',middleBusB)
                    }}
                  >              
                  <Text style={styles.listFontStyle}>
                    中型巴士
                  </Text>
                </TouchableOpacity>
                </View>
                <View style={styles.listStyle}>
                  <Text style={styles.listFontStyle}>
                    {taxtB-1}
                  </Text>
                  <TouchableOpacity
                  style={styles.buttonStylesList}
                    onPress={() => {
                      setTaxtB(taxtB+1);
                      CountFunc('Taxi','B',taxtB)
                    }}
                  >                
                    <Text style={styles.listFontStyle}>
                      的士
                    </Text> 
                  </TouchableOpacity>
                </View>
                <View style={{flexDirection:'row',justifyContent:'space-around'}}>
                  <View style={{alignItems:'center'}}>
                    <Text style={styles.listFontStyle}>
                      電單車
                    </Text>
                    <Text style={styles.listFontStyle}>
                      {motorCycleB-1}
                    </Text>
                    <TouchableOpacity
                      style={styles.buttonStylesListUnder}
                      onPressIn={() => {
                        setMotoCycleB(motorCycleB+1);
                        CountFunc('MotorCycle','B',motorCycleB)
                      }}
                      
                    >
                      <Text style={styles.listFontStyle}>
                        +1
                      </Text>
                    </TouchableOpacity>
                  </View>
                  <View style={{alignItems:'center'}}>
                    <Text style={styles.listFontStyle}>
                      私家車
                    </Text>
                    <Text style={styles.listFontStyle}>
                      {compactCarB-1}
                    </Text>
                    <TouchableOpacity
                      style={styles.buttonStylesListUnder}
                      onPressIn={() => {
                        setCompactCarB(compactCarB+1);
                        CountFunc('CompactCar','B',compactCarB)
                      }}
                  >
                      <Text style={styles.listFontStyle}>
                        +1
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>      
            <View style={{alignItems:'center',justifyContent:'center',paddingHorizontal:windowWidth/40}}>
              <Text style={{fontSize:windowHeight/60,fontWeight:'bold',paddingVertical:windowHeight/100}}>
                重設數車數目
              </Text>
            
              <View style={{paddingHorizontal:windowWidth/20,justifyContent:'center'}}>
                <TouchableOpacity 
                  style={[styles.buttonStyles]} 
                  onPress={() => {resetCount()}}
                  >
                  <Text style={[styles.buttonTextStyle,{color: isScanning? '#676767':'#000000'}]}>
                    Reset
                  </Text>
                </TouchableOpacity>
              </View>
              <Text>
                {latitudeRef.current},{longitudeRef.current}
              </Text>
            </View>
        </View>
        :
        <TouchableWithoutFeedback onPress={() => {Keyboard.dismiss()}}>
          <View style={{alignItems:'center',marginTop:windowHeight/3}}>
            <View style={{padding:windowHeight/100}}> 
              <Text style={{fontSize:windowHeight/50,fontWeight:'bold'}}>
                UMTEC - 數車及藍牙收集器
              </Text>
            </View>
            <TextInput
              onChangeText={(res) => {setUserNum(res)}}
              value={userNum}
              style={styles.textInputStyle}
              label='調查員編號'
              mode = 'outlined'
              keyboardType = 'number-pad'
              dense
            />
            <TextInput
              onChangeText={(res) => {setLocations(res)}}
              value={locations}
              style={styles.textInputStyle}
              label='調查地點'
              mode = 'outlined'
              multiline
              dense
            />
            <TouchableOpacity 
              style={[styles.buttonStylesListUnder,{marginTop:windowHeight/100}]}
              onPressIn = {() => {console.log('gg')}}
              onPress = {() => {logInAlert()}}
            >
              <Text>
                登入
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => {
              getFinLocationPermission()
            }}>
              <View style={{marginTop: windowHeight/3}}>
                <Text>
                  Version : 1.1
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
  HeaderContiner:{
    alignItems:'center',
    padding:windowHeight/100,
  },
  buttonContiner:{
    flexDirection:'row',
    alignItems:'center',
    justifyContent:'center'
  },
  buttonStyles:{
    borderWidth:1,
    borderRadius:5,
    justifyContent:'center',
  },
  buttonStylesList : {
    borderRadius:10,
    padding:windowHeight/300,
    width:windowWidth/4,
    alignItems:'center',
    backgroundColor:'pink',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 2,
  },
  buttonStylesListUnder : {
    borderRadius:10,
    padding:windowHeight/300,
    width:windowWidth/5,
    height:windowHeight/16,
    alignItems:'center',
    justifyContent:'center',
    backgroundColor:'pink',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 2,
  },
  buttonTextStyle:{
    padding:windowHeight/100,
    fontSize:windowHeight/60,
    fontWeight:'bold',
    alignSelf:'center'
  },
  statusContiner:{
    alignItems:'center',
  },
  statusTextStyles:{
    fontSize:windowHeight/50,
    fontWeight:'bold'
  },
  listStyle:{
    flexDirection:'row',
    justifyContent:'space-between',
    padding:windowWidth/50,
  },
  listFontStyle:{
    fontSize:windowHeight/38
  },
  textInputStyle:{
    width:windowWidth/3,  
  }
})

export default App;