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
  NativeModules,
  NativeEventEmitter,
  Platform,
  PermissionsAndroid,
  FlatList,
  TouchableHighlight,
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

  const [compactCarA, setCompactCarA] = useState(0)
  const [motorCycleA, setMotoCycleA] = useState(0)
  const [taxtA, setTaxtA] = useState(0)
  const [middleBusA, setMiddleBusA] = useState(0)
  const [hugeBusA, setHugeBusA] =useState(0)
  const [tourBusA, setTourBusA] = useState(0)
  const [truckA, setTruckA] = useState(0)
  const [middleTruckA, setMiddleTruckA] = useState(0)
  const [otherA, setOtherA] = useState(0)
  const [resverA, setResverA] =useState(0)

  const [compactCarB, setCompactCarB] = useState(0)
  const [motorCycleB, setMotoCycleB] = useState(0)
  const [taxtB, setTaxtB] = useState(0)
  const [middleBusB, setMiddleBusB] = useState(0)
  const [hugeBusB, setHugeBusB] =useState(0)
  const [tourBusB, setTourBusB] = useState(0)
  const [truckB, setTruckB] = useState(0)
  const [middleTruckB, setMiddleTruckB] = useState(0)
  const [otherB, setOtherB] = useState(0)
  const [resverB, setResverB] =useState(0)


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
      console.log('devices: ' + JSON.stringify(devices))
      
      devices.map((res) => {
        console.log(res)
         bleList= {
            address : res.address,
            class : res.class,
            id : res.id,
            name : res.name,
            time : moment().format('MMMM DD YYYY, h:mm:ss a'),
            index : uuid.v4()
        }
        deviceList.push(bleList)
        setList(prev=>[...prev,bleList])
      })
      RNFS.appendFile(path,jsonToCSV(deviceList),'utf8')
      .then((res) => {
        console.log('res: ' + res)
        ToastAndroid.show(`append file ${path}`,ToastAndroid.LONG)
      })
      .catch((err) => {
        RNFS.writeFile(path,jsonToCSV(deviceList),'utf8')
        .then((res) => {
          ToastAndroid.show(`wrote file ${path}`,ToastAndroid.LONG)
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

  readContent = () => {
    const mainPath = RNFS.DownloadDirectoryPath + `/${moment().format('MMMM-DD-YYYY')}.csv`
    const csvFile = jsonToCSV(list);

    RNFS.readFile(mainPath,'utf8')
    .then((res) => {
      RNFS.appendFile(mainPath,csvFile,'utf8')
      .then((res) => {
        ToastAndroid.show(`append file ${mainPath}`,ToastAndroid.LONG)
      })
      .catch((res) => {
        console.warn('error: ' + res)
      })
    })
    .catch(error => {
      ToastAndroid.show(`wrote file ${mainPath}`,ToastAndroid.LONG)
    })
  }

  const results = async() => {
    try {
      const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
          PermissionsAndroid.PERMISSIONS.WRITE_MEDIA_STORAGE
      );
      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          console.log("Permission granted");

          const csvFile = jsonToCSV(list);
          const path = RNFS.DownloadDirectoryPath + `/${moment().format('MMMM-DD-YYYY')}.csv`
          RNFS.writeFile(path,csvFile,'utf8')
          .then((res) =>{
            ToastAndroid.show(`wrote file ${path}`,ToastAndroid.LONG)
            console.log(`wrote file ${path}`)
            console.log(res)})
      } else {
          console.log('Permission denied');
      }
      } catch (err) {
          console.warn(err);
      }
  } 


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
            <View style={{flexDirection:'row',justifyContent:'space-around'}}>
              <View style={{alignItems:'center'}}>
                <Text style={styles.listFontStyle}>
                  私家車
                </Text>
                <Text style={styles.listFontStyle}>
                  {compactCarA}
                </Text>
                <TouchableOpacity>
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
                  {motorCycleA}
                </Text>
                <TouchableOpacity>
                  <Text style={styles.listFontStyle}>
                    +1
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.listStyle}>
              <Text style={styles.listFontStyle}>
                的士
              </Text>
              <Text style={styles.listFontStyle}>
                {taxtA}
              </Text>
            </View>
            <View style={styles.listStyle}>
              <Text style={styles.listFontStyle}>
                中型巴士
              </Text>
              <Text style={styles.listFontStyle}>
                {middleBusA}
              </Text>
            </View>
            <View style={styles.listStyle}>
              <Text style={styles.listFontStyle}>
                大型巴士
              </Text>
              <Text style={styles.listFontStyle}>
                {hugeBusA}
              </Text>
            </View>
            <View style={styles.listStyle}>
              <Text style={styles.listFontStyle}>
                旅遊巴
              </Text>
              <Text style={styles.listFontStyle}>
                {tourBusA}
              </Text>
            </View>
            <View style={styles.listStyle}>
              <Text style={styles.listFontStyle}>
                小型貨車
              </Text>
              <Text style={styles.listFontStyle}>
                {truckA}
              </Text>
            </View>
            <View style={styles.listStyle}>
              <Text style={styles.listFontStyle}>
                大型貨車
              </Text>
              <Text style={styles.listFontStyle}>
                {middleTruckA}
              </Text>
            </View>
            <View style={styles.listStyle}>
              <Text style={styles.listFontStyle}>
                其他
              </Text>
              <Text style={styles.listFontStyle}>
                {otherA}
              </Text>
            </View>
            <View style={styles.listStyle}>
              <Text style={styles.listFontStyle}>
                空
              </Text>
              <Text style={styles.listFontStyle}>
                {resverA}
              </Text>
            </View>
          </View>
          <View style={{flex:1,borderLeftWidth:1}}>
            <View style={{flexDirection:'row',justifyContent:'space-around'}}>
              <View style={{alignItems:'center'}}>
                <Text style={styles.listFontStyle}>
                  私家車
                </Text>
                <Text style={styles.listFontStyle}>
                  {compactCarB}
                </Text>
                <TouchableOpacity>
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
                <TouchableOpacity>
                  <Text style={styles.listFontStyle}>
                    +1
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.listStyle}>
              <Text style={styles.listFontStyle}>
                的士
              </Text>
              <Text style={styles.listFontStyle}>
                {taxtB}
              </Text>
            </View>
            <View style={styles.listStyle}>
              <Text style={styles.listFontStyle}>
                中型巴士
              </Text>
              <Text style={styles.listFontStyle}>
                {middleBusB}
              </Text>
            </View>
            <View style={styles.listStyle}>
              <Text style={styles.listFontStyle}>
                大型巴士
              </Text>
              <Text style={styles.listFontStyle}>
                {hugeBusB}
              </Text>
            </View>
            <View style={styles.listStyle}>
              <Text style={styles.listFontStyle}>
                旅遊巴
              </Text>
              <Text style={styles.listFontStyle}>
                {tourBusB}
              </Text>
            </View>
            <View style={styles.listStyle}>
              <Text style={styles.listFontStyle}>
                小型貨車
              </Text>
              <Text style={styles.listFontStyle}>
                {truckB}
              </Text>
            </View>
            <View style={styles.listStyle}>
              <Text style={styles.listFontStyle}>
                大型貨車
              </Text>
              <Text style={styles.listFontStyle}>
                {middleTruckB}
              </Text>
            </View>
            <View style={styles.listStyle}>
              <Text style={styles.listFontStyle}>
                其他
              </Text>
              <Text style={styles.listFontStyle}>
                {otherB}
              </Text>
            </View>
            <View style={styles.listStyle}>
              <Text style={styles.listFontStyle}>
                空
              </Text>
              <Text style={styles.listFontStyle}>
                {resverB}
              </Text>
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
    paddingHorizontal:windowWidth/30
  },
  listFontStyle:{
    fontSize:windowHeight/30
  }

})

export default App;