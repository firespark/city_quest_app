import { View, Text, TouchableOpacity } from 'react-native'
import { profileStyle } from '../../styles/profileStyle'

export const ProfileField = ({ label, value, onEdit }) => (
    <View style={profileStyle.field}>
        <View style={profileStyle.fieldHeader}>
            <Text style={profileStyle.label}>{label}</Text>
            {onEdit && (
                <TouchableOpacity activeOpacity={0.7} accessibilityRole="button" onPress={onEdit}>
                    <Text style={profileStyle.actionText}>Изменить</Text>
                </TouchableOpacity>
            )}
        </View>
        <Text selectable style={profileStyle.fieldValue}>{value}</Text>
    </View>
)
