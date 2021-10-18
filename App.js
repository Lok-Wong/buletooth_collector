/**
 * Sample BLE React Native App
 *
 * @format
 * @flow strict-local
 */

 import React, {
  useState,
  useEffect,
  useRef,
} from 'react';
import {
  Alert,
  SafeAreaView,
  StyleSheet,
  ScrollView,
  View,
  Text,
  Platform,
  PermissionsAndroid,
  FlatList,
  Dimensions,
  TouchableOpacity,
  ToastAndroid
} from 'react-native';

import BluetoothSerial, { isConnected } from 'react-native-bluetooth-serial-next'
import moment from 'moment'
import { jsonToCSV } from 'react-native-csv';
import RNFS, { appendFile } from 'react-native-fs'
import uuid from 'react-native-uuid';

const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

const App = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [autoScanning, setAutoScanning] =  useState(true);
  const [list, setList] = useState([]);
  const stopRef = useRef(false);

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
    await setAutoScanning(true)

    console.log(stopRef.current)

    while (autoScanning===true){

      try{
      setIsScanning(true)
      const devices = await BluetoothSerial.discoverUnpairedDevices();
      const path = RNFS.DownloadDirectoryPath + `/${moment().format('MMMM-DD-YYYY')}.csv`
      const deviceList = []

      devices.map((res) => {
         bleList= [
            res.address,
            res.class,
            res.name,
            moment().format('MMMM DD YYYY,h:mm:ss a'),
         ];
        deviceList.push(bleList)
        setList(prev=>[...prev,bleList])
      });

      const headerString = 'Address,Class,Name,Time'
      const rowString = deviceList.map(res => 
        `${res[0]},${res[1]},${res[2]},${res[3]}\n`).join('')
      const csvString = `${headerString}${rowString}`

      RNFS.appendFile(path,rowString,'utf8')
      .then((res) => {
      })
      .catch((err) => {
        RNFS.writeFile(path,csvString,'utf8')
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
          <Text style={styles.statusTextStyles}>
           scanning...
          </Text>
        );    
      default:
        return(
          <Text>
            noEvent
          </Text>
        );
    }
  }

  CountFunc = async(type,way,totalCount) => {
   const path = await RNFS.DownloadDirectoryPath + `/${moment().format('MMMM-DD-YYYY')}-counting.csv`
    countList = [
      [
      type,
      totalCount,
      way,
      moment().format('MMM-DD-YYY,h:mm:ss-a') 
      ]
    ]
    const headerString = 'Type,TotalCount,Direction,Time\n' ;
    const rowString = await countList.map(res => `${res[0]},${res[1]},${res[2]},${res[3]}\n`).join('');
    const csvString = `${headerString}${rowString}`

    console.log('rowString: ' + rowString)

    RNFS.appendFile(path,rowString,'utf8')
    .then((res) => {
    })
    .catch((err) => {
      RNFS.writeFile(path,csvString,'utf8')
      .then((res) => {
      })
      .catch((err) => {
        console.warn('error: ' + err +'' +'please restart tha app')
      })
    })
  }

  // readContent = () => {
  //   const mainPath = RNFS.DownloadDirectoryPath + `/${moment().format('MMMM-DD-YYYY')}.csv`
  //   const csvFile = jsonToCSV(list);

  //   RNFS.readFile(mainPath,'utf8')
  //   .then((res) => {
  //     RNFS.appendFile(mainPath,csvFile,'utf8')
  //     .then((res) => {
  //       ToastAndroid.show(`append file ${mainPath}`,ToastAndroid.LONG)
  //     })
  //     .catch((res) => {
  //       console.warn('error: ' + res)
  //     })
  //   })
  //   .catch(error => {
  //     ToastAndroid.show(`wrote file ${mainPath}`,ToastAndroid.LONG)
  //   })
  // }

  // const results = async() => {
  //   try {
  //     const granted = await PermissionsAndroid.request(
  //         PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
  //         PermissionsAndroid.PERMISSIONS.WRITE_MEDIA_STORAGE
  //     );
  //     if (granted === PermissionsAndroid.RESULTS.GRANTED) {
  //         console.log("Permission granted");

  //         const csvFile = jsonToCSV(list);
  //         const path = RNFS.DownloadDirectoryPath + `/${moment().format('MMMM-DD-YYYY')}.csv`
  //         RNFS.writeFile(path,csvFile,'utf8')
  //         .then((res) =>{
  //           ToastAndroid.show(`wrote file ${path}`,ToastAndroid.LONG)
  //           console.log(`wrote file ${path}`)
  //           console.log(res)})
  //     } else {
  //         console.log('Permission denied');
  //     }
  //     } catch (err) {
  //         console.warn(err);
  //     }
  // } 


  return (
    <View>
      <View style={styles.HeaderContiner}>
        <Text style={{fontSize:windowHeight/50,fontWeight:'bold'}}>
          UMTEC
        </Text>
      </View>
      <View style={styles.buttonContiner}>
        <TouchableOpacity 
          style={[styles.buttonStyles,{borderColor: isScanning? '#676767' : '#000000'}]} 
          onPress={() => {startDiscovery()}}
          disabled = {isScanning}
          >
          <Text style={[styles.buttonTextStyle,{color: isScanning? '#676767':'#000000'}]}>
            Scan
          </Text>
        </TouchableOpacity>
        <View style={{alignItems:'center'}}>
          <View>
            <Text style={{fontSize:windowHeight/60,fontWeight:'bold'}}>
              藍牙搜索器
            </Text>
          </View>
          <View style={styles.statusContiner}>
            {rednerStatus()}
          </View>
          <View>
            <Text>
            devices list.length : {list.length}
            </Text>
          </View>
        </View>
        <TouchableOpacity 
          style={[styles.buttonStyles,{borderColor: !isScanning? '#676767' : '#000000'}]} 
          onPress={() => {cancelDiscovery()}}
          disabled = {!isScanning}
          >
          <Text style={[styles.buttonTextStyle,{color: !isScanning? '#676767':'#000000'}]}>
            cancel
          </Text>
        </TouchableOpacity>
      </View>
      <View style={{borderBottomWidth:1,marginHorizontal:windowWidth/50,marginTop:windowHeight/100}}></View>
        <View style={{flexDirection:'row'}}>
          <View style={{flex:1,alignItems:'center',borderRightWidth:1}}>
            <Text style={{fontWeight:'bold',fontSize:windowHeight/40}}>
              方向a
            </Text>
          </View>
          <View style={{flex:1,alignItems:'center',borderLeftWidth:1}}>
            <Text style={{fontWeight:'bold',fontSize:windowHeight/40}}>
              方向b
            </Text>
          </View>
        </View>
        <View style={{flexDirection:'row'}}>
          <View style={{flex:1,borderRightWidth:1}}>
            
            <View style={styles.listStyle}>
              <TouchableOpacity
              style={styles.buttonStyles}
              onPress={() => {
                setTaxtA(taxtA+1);
                CountFunc('Taxt','A',taxtA)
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
            <View style={styles.listStyle}>
              <TouchableOpacity
              style={styles.buttonStyles}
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
            style={styles.buttonStyles}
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
              style={styles.buttonStyles}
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
              style={styles.buttonStyles}
                onPress={() => {
                  setTruckA(truckA+1);
                  CountFunc('TruckA','A',truckA)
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
              style={styles.buttonStyles}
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
              style={styles.buttonStyles}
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
                style={styles.buttonStyles}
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
            <View style={{flexDirection:'row',justifyContent:'space-around'}}>
              <View style={{alignItems:'center'}}>
                <Text style={styles.listFontStyle}>
                  私家車
                </Text>
                <Text style={styles.listFontStyle}>
                  {compactCarA-1}
                </Text>
                <TouchableOpacity 
                style={styles.buttonStyles}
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
                style={styles.buttonStyles}
                onPress={() => {
                  setMotoCycleA(motorCycleA + 1);
                  CountFunc('motorCycle','A',motorCycleA);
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
                {taxtB-1}
              </Text>
              <TouchableOpacity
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
            <View style={styles.listStyle}>
              <Text style={styles.listFontStyle}>
                {middleBusB-1}
              </Text>
              <TouchableOpacity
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
                {hugeBusB-1}
              </Text>
              <TouchableOpacity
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
                {tourBusB-1}
              </Text>
              <TouchableOpacity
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
                {truckB-1}
              </Text>
              <TouchableOpacity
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
                {hugeTruckB-1}
              </Text>
              <TouchableOpacity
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
                {otherB-1}
              </Text>
              <TouchableOpacity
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
                {resverB-1}
              </Text>
              <TouchableOpacity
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
            <View style={{flexDirection:'row',justifyContent:'space-around'}}>
              <View style={{alignItems:'center'}}>
                <Text style={styles.listFontStyle}>
                  私家車
                </Text>
                <Text style={styles.listFontStyle}>
                  {compactCarB-1}
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    setCompactCarB(compactCarB+1);
                    CountFunc('CompactCar','B',compactCarB)
                  }}
               >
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
                  {motorCycleB}
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    setMotoCycleB(motorCycleB+1);
                    CountFunc('MotorCycle','B',motorCycleB)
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
    </View>

  );
};

const styles = StyleSheet.create({
  HeaderContiner:{
    alignItems:'center',
    padding:windowHeight/100
  },
  buttonContiner:{
    flexDirection:'row',
    justifyContent:'space-around'
  },
  buttonStyles:{
    borderWidth:1,
    borderRadius:5,
    justifyContent:'center'
  },
  buttonTextStyle:{
    padding:windowHeight/100,
    fontSize:windowHeight/60,
    fontWeight:'bold'
  },
  statusContiner:{
    alignItems:'center',
  },
  statusTextStyles:{
    fontSize:windowHeight/40
  },
  listStyle:{
    flexDirection:'row',
    justifyContent:'space-between',
    padding:windowWidth/50
  },
  listFontStyle:{
    fontSize:windowHeight/30
  }

})

export default App;