import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { RelativePlayer, ZoneName } from '../../../core/Constants';

export default class JiminyCricketGhostOfChristmasPast extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '146_WSP',
            internalName: 'jiminy cricket_ghost of christmas past',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[LOOK INTO YOUR PAST] Whenever you put a card under this character, you may put a card from your discard into your inkwell facedown and exerted.',
            when: {
                onPutCardUnder: (event, context) => event.card === context.source
            },
            targetResolver: {
                canChooseNoCards: true,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.inkCard()
            }
        });
    }
}