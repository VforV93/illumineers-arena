import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GameStateChangeRequired, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class TipoGrowingSon extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '157_SSK',
            internalName: 'tipo_growing son',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[MEASURE ME AGAIN] When you play this character, you may put a card from your hand into your inkwell facedown and exerted.',
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                canChooseNoCards: true,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Hand,
                mustChangeGameState: GameStateChangeRequired.MustFullyResolve,
                immediateEffect: AbilityHelper.immediateEffects.inkCard()
            })
        });
    }
}