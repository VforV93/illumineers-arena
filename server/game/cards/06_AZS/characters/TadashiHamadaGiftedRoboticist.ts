import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class TadashiHamadaGiftedRoboticist extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '155_AZS',
            internalName: 'tadashi hamada_gifted roboticist',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[SOMEONE HAS TO HELP] During an opponent\'s turn, when this character is banished, you may put the top card of your deck into your inkwell facedown. Then, put this card into your inkwell facedown.',
            optional: true,
            when: {
                onCardBanished: (event, context) =>
                    event.card === context.source &&
                    context.game.actionPhaseActivePlayer === context.source.owner.opponent,
            },
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                AbilityHelper.immediateEffects.inkCard({ target: context.player.getTopCardOfDeck() }),
                AbilityHelper.immediateEffects.inkCard({ target: context.source }),
            ]),
        });
    }
}
