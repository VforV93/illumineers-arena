import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';

export default class HeiHeiPersistentPresence extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '43_ROF',
            internalName: 'heihei_persistent presence'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[HE\'S BACK!] When this character is banished in a challenge, return this card to your hand.',
            when: {
                onCardBanished: (event, context) =>
                    event.isDefeatedByAttacker && event.card === context.source && event.defeatSource?.type === DefeatSourceType.Attack
            },
            immediateEffect: AbilityHelper.immediateEffects.returnToHand()
        });
    }
}