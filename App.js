/**
 * Sample BLE React Native App
 *
 * @format
 * @flow strict-local
 */

 import React, {
  useState,
  useEffect,
} from 'react';
import {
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

import {
  Colors,
} from 'react-native/Libraries/NewAppScreen';

import BleManager from 'react-native-ble-manager';
import RNBluetoothClassic, {
  BluetoothDevice
} from 'react-native-bluetooth-classic';
import BluetoothDevices from "react-native-bluetooth-devices";
import BluetoothSerial from 'react-native-bluetooth-serial-next'
import moment from 'moment'
import { jsonToCSV } from 'react-native-csv';
import RNFS from 'react-native-fs'
import RNFetchBlob from 'react-native-fetch-blob'
import uuid from 'react-native-uuid';
const fs = RNFetchBlob.fs



const BleManagerModule = NativeModules.BleManager;
const bleManagerEmitter = new NativeEventEmitter(BleManagerModule);
const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;

const App = () => {
  const [isScanning, setIsScanning] = useState(false);
  // const peripherals = new Map();
  const [list, setList] = useState([]);

  const [classInfo, setClassInfo] = useState()


  // const startScan = () => {
  //   if (!isScanning) {
  //     BleManager.scan([], 3, true).then((results) => {
  //       console.log('Scanning...');
  //       console.log('result' + results)
  //       setIsScanning(true);
  //     }).catch(err => {
  //       console.error("error: " + err);
  //     });
  //   }    
  // }
  
  // const handleStopScan = () => {
  //   console.log('Scan is stopped');
  //   setIsScanning(false);
  // }

  // const handleDisconnectedPeripheral = (data) => {
  //   let peripheral = peripherals.get(data.peripheral);
  //   if (peripheral) {
  //     peripheral.connected = false;
  //     peripherals.set(peripheral.id, peripheral);
  //     setList(Array.from(peripherals.values()));
  //   }
  //   console.log('Disconnected from ' + data.peripheral);
  // }

  // const handleUpdateValueForCharacteristic = (data) => {
  //   console.log('Received data from ' + data.peripheral + ' characteristic ' + data.characteristic, data.value);
  // }

  // const retrieveConnected = () => {
  //   BleManager.getConnectedPeripherals([]).then((results) => {
  //     if (results.length == 0) {
  //       console.log('No connected peripherals')
  //     }
  //     console.log(results);
  //     for (var i = 0; i < results.length; i++) {
  //       var peripheral = results[i];
  //       peripheral.connected = true;
  //       peripherals.set(peripheral.id, peripheral);
  //       setList(Array.from(peripherals.values()));
  //     }
  //   });
  // }

  // const handleDiscoverPeripheral = (peripheral) => {
  //   console.log('Got ble peripheral', peripheral);
  //   if (!peripheral.name) {
  //     peripheral.name = 'NO NAME';
  //   }
  //   peripherals.set(peripheral.id, peripheral);
  //   setList(Array.from(peripherals.values()));
  // }

  // const testPeripheral = (peripheral) => {
  //   if (peripheral){
  //     if (peripheral.connected){
  //       BleManager.disconnect(peripheral.id);
  //     }else{
  //       BleManager.connect(peripheral.id).then(() => {
  //         let p = peripherals.get(peripheral.id);
  //         if (p) {
  //           p.connected = true;
  //           peripherals.set(peripheral.id, p);
  //           setList(Array.from(peripherals.values()));
  //         }
  //         console.log('Connected to ' + peripheral.id);


  //         setTimeout(() => {

  //           /* Test read current RSSI value */
  //           BleManager.retrieveServices(peripheral.id).then((peripheralData) => {
  //             console.log('Retrieved peripheral services', peripheralData);

  //             BleManager.readRSSI(peripheral.id).then((rssi) => {
  //               console.log('Retrieved actual RSSI value', rssi);
  //               let p = peripherals.get(peripheral.id);
  //               if (p) {
  //                 p.rssi = rssi;
  //                 peripherals.set(peripheral.id, p);
  //                 setList(Array.from(peripherals.values()));
  //               }                
  //             });                                          
  //           });

  //           // Test using bleno's pizza example
  //           // https://github.com/sandeepmistry/bleno/tree/master/examples/pizza
  //           /*
  //           BleManager.retrieveServices(peripheral.id).then((peripheralInfo) => {
  //             console.log(peripheralInfo);
  //             var service = '13333333-3333-3333-3333-333333333337';
  //             var bakeCharacteristic = '13333333-3333-3333-3333-333333330003';
  //             var crustCharacteristic = '13333333-3333-3333-3333-333333330001';
  //             setTimeout(() => {
  //               BleManager.startNotification(peripheral.id, service, bakeCharacteristic).then(() => {
  //                 console.log('Started notification on ' + peripheral.id);
  //                 setTimeout(() => {
  //                   BleManager.write(peripheral.id, service, crustCharacteristic, [0]).then(() => {
  //                     console.log('Writed NORMAL crust');
  //                     BleManager.write(peripheral.id, service, bakeCharacteristic, [1,95]).then(() => {
  //                       console.log('Writed 351 temperature, the pizza should be BAKED');
                        
  //                       //var PizzaBakeResult = {
  //                       //  HALF_BAKED: 0,
  //                       //  BAKED:      1,
  //                       //  CRISPY:     2,
  //                       //  BURNT:      3,
  //                       //  ON_FIRE:    4
  //                       //};
  //                     });
  //                   });
  //                 }, 500);
  //               }).catch((error) => {
  //                 console.log('Notification error', error);
  //               });
  //             }, 200);
  //           });*/

            

  //         }, 900);
  //       }).catch((error) => {
  //         console.log('Connection error', error);
  //       });
  //     }
  //   }

  // }

  // useEffect(() => {
  //   BleManager.start({showAlert: false});

  //   bleManagerEmitter.addListener('BleManagerDiscoverPeripheral', handleDiscoverPeripheral);
  //   bleManagerEmitter.addListener('BleManagerStopScan', handleStopScan );
  //   bleManagerEmitter.addListener('BleManagerDisconnectPeripheral', handleDisconnectedPeripheral );
  //   bleManagerEmitter.addListener('BleManagerDidUpdateValueForCharacteristic', handleUpdateValueForCharacteristic );

  //   if (Platform.OS === 'android' && Platform.Version >= 23) {
  //     PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION).then((result) => {
  //         if (result) {
  //           console.log("Permission is OK");
  //         } else {
  //           PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION).then((result) => {
  //             if (result) {
  //               console.log("User accept");
  //             } else {
  //               console.log("User refuse");
  //             }
  //           });
  //         }
  //     });
  //   }  
    
  //   return (() => {
  //     console.log('unmount');
  //     bleManagerEmitter.removeListener('BleManagerDiscoverPeripheral', handleDiscoverPeripheral);
  //     bleManagerEmitter.removeListener('BleManagerStopScan', handleStopScan );
  //     bleManagerEmitter.removeListener('BleManagerDisconnectPeripheral', handleDisconnectedPeripheral );
  //     bleManagerEmitter.removeListener('BleManagerDidUpdateValueForCharacteristic', handleUpdateValueForCharacteristic );
  //   })
  // }, []);

  // const renderItem = (item) => {
  //   const color = item.connected ? 'green' : '#fff';
  //   return (
  //     <TouchableHighlight onPress={() => testPeripheral(item) }>
  //       <View style={[styles.row, {backgroundColor: color}]}>
  //         <Text style={{fontSize: 12, textAlign: 'center', color: '#333333', padding: 10}}>{item.name}</Text>
  //         <Text style={{fontSize: 10, textAlign: 'center', color: '#333333', padding: 2}}>RSSI: {item.rssi}</Text>
  //         <Text style={{fontSize: 8, textAlign: 'center', color: '#333333', padding: 2, paddingBottom: 20}}>{item.id}</Text>
  //       </View>
  //     </TouchableHighlight>
  //   );
  // }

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
    // bleList = {}
    try{
      setIsScanning(true)
    const devices = await BluetoothSerial.listUnpaired();
    
    devices.map((res) => {
      console.log(res)
      bleList={
        address : res.address,
        class : res.class,
        id : res.id,
        name : res.name,
        time : moment().format('MMMM DD YYYY, h:mm:ss a'),
        index : uuid.v4()
      }
      setList(prev=>[...prev,bleList])
    })
      setIsScanning(false)
    }
    catch (err) {
      console.log(err)
    } 
    // try {
    //   let granted = await requestAccessFineLocationPermission();
  
    //   if (!granted) {
    //   throw new Error(`Access fine location was not granted`);
    //   }
  
    //   setIsScanning(true)
  
    //   try {
    //   let unpaired = await RNBluetoothClassic.startDiscovery();
    //   let infos = []
    //   unpaired.map((res) => {
    //     infos.push(res)
    //     console.log(infos)
    //   })      
    //     setClassInfo(infos)
    //     console.log('length: ' + infos.length)
    //   } finally {
    //     setIsScanning(false)
    //     console.log('finished scanning')
    //   }      
    // } catch (err) {
    //   console.log(err)
    // }
  }

  cancelDiscovery = async () => {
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

  const headerString  = 'Address,Class,id,Name,Time\n';

  const results = async() => {
    try {
      const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE
      );
      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          console.log("Permission granted");

          const csvFile = jsonToCSV(list);
          const path = RNFS.DownloadDirectoryPath + '/testabc.csv'
          RNFetchBlob.fs.writeFile(path,csvFile,'utf8')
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

    // RNFS.writeFile (path, 'Lorem ipsum dolor sit amet', 'utf8')
    // .then((success) => {
    //   console.log(`wrote file ${path}`)
    //   console.log(success)
    // })
    // .finally(() => {
    //   console.log('finished Saving')
    // })
    // .catch(err => console.log('err: ' + err)
  } 

  const readContent = () => {
    RNFS.readDir(RNFS.DownloadDirectoryPath).then((res)=>{console.log(res)});
  }


  return (
    <View>
      <View style={styles.HeaderContiner}>
        <Text>
          澳大創科
        </Text>
      </View>
      <View style={styles.buttonContiner}>
        <TouchableOpacity style={styles.buttonStyles} onPress={() => {startDiscovery()}}>
          <Text style={styles.buttonTextStyle}>
            start
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.buttonStyles} onPress={() => {cancelDiscovery()}}>
          <Text style={styles.buttonTextStyle}>
            cancel
          </Text>
        </TouchableOpacity>
      </View>
      <View style={styles.statusContiner}>
       {rednerStatus()}
      </View>
      <View style={styles.buttonContiner}>
        <TouchableOpacity style={styles.buttonStyles} onPress={() => {results()}}>
          <Text style={styles.buttonTextStyle}>
            save
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.buttonStyles} onPress={() => {readContent()}}>
          <Text style={styles.buttonTextStyle}>
            read
          </Text>
        </TouchableOpacity>
      </View>

      <View style={{height:windowHeight/1.4,borderWidth:1}}>
        <FlatList
          data = {list}
          keyExtractor = {item => item.index}
          renderItem = {item => {
            return(
              <View>
                <Text>
                 Order: {item.index}
                </Text>
                <Text>
                  Time: {item.item.time}
                </Text>
                <Text>
                  {
                    item.item.name === null ?
                    'Name: null'
                    :
                    'Name: ' + item.item.name
                  }
                </Text>
                <Text>
                 Address: {item.item.address}
                </Text>
                <Text>
                 Class: {item.item.class}
                </Text>
                <Text>
                 Id: {item.item.index}
                </Text>
                <Text>
                  --------------------
                </Text>
              </View>
            )
          }}
          ListEmptyComponent ={() => {
            return(
              <View>
                <Text>
                  abc
                </Text>
              </View>
            )
          }}
        />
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
    borderWidth:0.5,
    borderRadius:5
  },
  buttonTextStyle:{
    padding:windowHeight/100
  },
  statusContiner:{
    alignItems:'center',
    marginTop:windowHeight/50
  },
  statusTextStyles:{
    fontSize:windowHeight/40
  }

})

export default App;