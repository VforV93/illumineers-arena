import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, RelativePlayer } from '../../../core/Constants';


export default class JafarTyrannicalHypnotist extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '172_SSK',
            internalName: 'jafar_tyrannical hypnotist',
        };
    }

    public override setupCardAbilities(registrar) {
        registrar.addConstantAbility({
            title: '[INTIMIDATING GAZE] Opposing characters with cost 4 or less can\'t challenge.',
            targetController: RelativePlayer.Opponent,
            matchTarget: (card, context) => card.isCharacter() && card.hasCost() && card.cost <= 4,
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Attack })
        });
    }
}