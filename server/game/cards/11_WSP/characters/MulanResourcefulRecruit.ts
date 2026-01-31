import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { GainLoreType } from '../../../core/Constants';

export default class MulanResourcefulRecruit extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '69_WSP',
            internalName: 'mulan_resourceful recruit'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[RIGOROUS TRAINING] Whenever this character quests, gain lore equal to her <STRENGTH>, to a maximum of 6 lore.',
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                type: GainLoreType.Other,
                loreAmount: Math.min(context.source.getStrength(), 6)
            }))
        });
    }
}
