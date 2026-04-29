import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: SUPERIOR SWIMMER During your turn, this character gains Evasive. (They can challenge characters with Evasive.) KEEPER OF ATLANTICA Whenever one of your locations is banished, you may put that card into your inkwell facedown and exerted.

export default class TritonYoungPrince extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '160_URS',
            internalName: 'triton_young prince',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[SUPERIOR SWIMMER] During your turn, this character gains Evasive.',
            condition: (context) => context.game.actionPhaseActivePlayer === context.source.controller,
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive),
        });

        registrar.addTriggeredAbility({
            title: '[KEEPER OF ATLANTICA] Whenever one of your locations is banished, you may put that card into your inkwell facedown and exerted.',
            optional: true,
            when: {
                onCardBanished: (event, context) =>
                    event.card.isLocation() &&
                    event.card.controller === context.source.controller,
            },
            immediateEffect: AbilityHelper.immediateEffects.inkCard((context) => ({
                target: context.event.card,
            })),
        });
    }
}
