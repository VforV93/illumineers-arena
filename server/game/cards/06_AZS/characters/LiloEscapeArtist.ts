import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { WildcardCardType, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class LiloEscapeArtist extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '2_AZS',
            internalName: 'lilo_escape artist'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[NO PLACE I\'D RATHER BE] At the start of your turn, if this card is in your discard, you may play her and she enters play exerted.',
            when: {
                onSetPhase: (event, context) => context.game.actionPhaseActivePlayer === context.source.owner
            },
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.playCardFromOutOfPlay({
                playAsType: WildcardCardType.Any,
                entersExerted: true
            }),
            zoneFilter: ZoneName.Discard
        });
    }
}
