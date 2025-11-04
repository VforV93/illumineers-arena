import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GameStateChangeRequired, RelativePlayer, ZoneName } from '../../../core/Constants';

export default class TipoGrowingSon extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '157_SSK',
            internalName: 'tipo_growing son',
        };
    }

    public override setupCardAbilities () {
        this.addWhenPlayedAbility({
            title: '[MEASURE ME AGAIN] When you play this character, you may put a card from your hand into your inkwell facedown and exerted.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Hand,
                mustChangeGameState: GameStateChangeRequired.MustFullyResolve,
                immediateEffect: AbilityHelper.immediateEffects.inkCard()
            })
        });
    }
}